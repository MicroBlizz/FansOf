// Fans Of · paquete games/taxi/paquetes/juego-1.js (construir, ADR 276): 24 archivos; la tabla de líneas va en games/taxi/paquetes/juego-1.js.lineas.json
// Fans Of Taxi · GUARDADO: lo que se recuerda en este navegador: dinero, récords de cada evento, sonido. Con cuenta, core la sube a la nube
// (CUENTA.cambio). Los volúmenes que pide el motor de sonido de core están abajo.
'use strict';
const TX_NUEVA = () => ({ v: 1, muted: false, musica: true, dinero: 0, records: {}, viajes: 0, derribos: 0, coche: 'taxi' });
const SAVE = (() => {
  let s = null; try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { s = null; }
  const n = TX_NUEVA();
  if (!s || typeof s !== 'object') return n;
  for (const k in n) if (s[k] === undefined) s[k] = n[k];
  return s;
})();
function txGuarda() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { /* sin almacenamiento: se juega igual */ } if (typeof CUENTA !== 'undefined') CUENTA.cambio(); }
function txRecord(clave, valor) { const antes = SAVE.records[clave] || 0; if (valor > antes) { SAVE.records[clave] = valor; txGuarda(); return true; } return false; }
// lo que pide el motor de sonido de core
function sonidoApagado() { return !!SAVE.muted; }
function volGeneral() { return SAVE.muted ? 0 : 1; }
function volMusica() { return SAVE.musica === false ? 0 : 0.5; }
function musicUpdate() { /* sin música propia todavía */ }
function enPartida() { return typeof EVENTOS !== 'undefined' && !!EVENTOS.activo; }

;
// Fans Of Taxi · GARAJE: los coches que puede llevar el jugador (el taxi de siempre y el deportivo) y la forma del deportivo, descrita
// con piezas sueltas: cajas, cilindros y «prismas» (un perfil lateral estirado a lo ancho, para el morro en cuña y la cabina tumbada).
// Aquí solo hay datos y cuentas: quien dibuja es escena.js. Solo cambia el aspecto: todos los coches se conducen igual.
// Dominio puro (sin DOM ni three), se prueba en Node.
'use strict';
const GARAJE = (() => {
  const COCHES = [
    { id: 'taxi', nombre: 'TAXI', color: 0xffcb3d },
    { id: 'deportivo', nombre: 'DEPORTIVO', color: 0xff7a1a },
  ];
  const de = id => COCHES.find(c => c.id === id) || COCHES[0];
  const siguiente = id => COCHES[(COCHES.indexOf(de(id)) + 1) % COCHES.length];

  // --- un prisma: el perfil (puntos [z, y], convexo; el morro mira a +z) estirado de -ancho/2 a +ancho/2. Devuelve triángulos sueltos
  // con su normal plana: { pos: [x, y, z, …], nor: [x, y, z, …] }
  function prisma(puntos, ancho) {
    const pos = [], nor = [], a = ancho / 2, n = puntos.length;
    const cz = puntos.reduce((s, p) => s + p[0], 0) / n, cy = puntos.reduce((s, p) => s + p[1], 0) / n;
    const cara = (v, normal) => { for (const p of orientada(v, normal)) { pos.push(p[0], p[1], p[2]); nor.push(normal[0], normal[1], normal[2]); } };
    for (let i = 1; i < n - 1; i++) for (const lado of [-1, 1]) cara([0, i, i + 1].map(k => [lado * a, puntos[k][1], puntos[k][0]]), [lado, 0, 0]);   // las dos tapas
    for (let i = 0; i < n; i++) {
      const p = puntos[i], q = puntos[(i + 1) % n], normal = haciaFuera(p, q, cz, cy);
      const A = [-a, p[1], p[0]], B = [a, p[1], p[0]], C = [a, q[1], q[0]], D = [-a, q[1], q[0]];
      cara([A, B, C], normal); cara([A, C, D], normal);
    }
    return { pos, nor };
  }
  // la normal del canto p-q, apuntando lejos del centro del perfil
  function haciaFuera(p, q, cz, cy) {
    const dz = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dz, dy) || 1;
    let ny = -dz / l, nz = dy / l;
    if (ny * ((p[1] + q[1]) / 2 - cy) + nz * ((p[0] + q[0]) / 2 - cz) < 0) { ny = -ny; nz = -nz; }
    return [0, ny, nz];
  }
  // los tres vértices en el orden que hace que el triángulo mire hacia su normal
  function orientada(v, normal) {
    const [p, q, r] = v, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    const x = u[1] * w[2] - u[2] * w[1], y = u[2] * w[0] - u[0] * w[2], z = u[0] * w[1] - u[1] * w[0];
    return x * normal[0] + y * normal[1] + z * normal[2] >= 0 ? v : [p, r, q];
  }

  // --- el deportivo: bajo, ancho y en cuña. Mide casi lo mismo que el taxi (2,1 de ancho y 4,5 de largo) y la mitad de alto
  const OSCURO = 0x20242e, CRISTAL = 0x18304a, FARO = 0xfff1a8, PILOTO = 0xff4b5c, LLANTA = 0xffe9a8, RUEDA = 0x2a2438, LETRERO = 0xffcb3d;
  const CUESTA = Math.atan2(0.32, 1.4);   // la inclinación del capó
  const caja = (color, p, t, r) => ({ forma: 'caja', color, p, t, r });
  const cil = (color, p, radio, alto, lados) => ({ forma: 'cil', color, p, radio, alto, lados });
  const perfil = (color, puntos, ancho) => ({ forma: 'prisma', color, puntos, ancho });
  function carroceria(color) {
    return [
      perfil(color, [[-2.2, 0.28], [2.2, 0.28], [2.3, 0.42], [0.9, 0.74], [-1.5, 0.88], [-2.2, 0.84], [-2.26, 0.5]], 2.1),   // morro afilado, capó en cuesta y culo alto
      perfil(CRISTAL, [[-1.9, 0.7], [1.05, 0.7], [0.1, 1.08], [-0.7, 1.06], [-1.9, 0.84]], 1.56),   // la cabina, de cristal oscuro
      perfil(color, [[-0.7, 1.04], [0.12, 1.06], [0.12, 1.12], [-0.7, 1.1]], 1.2),   // el techo
      perfil(color, [[-1.9, 0.82], [-0.7, 1.04], [-0.7, 1.1], [-1.9, 0.88]], 1.2),   // la tapa del motor
      caja(color, [-0.9, 0.6, 1.42], [0.4, 0.4, 1.05], [CUESTA, 0, 0]), caja(color, [0.9, 0.6, 1.42], [0.4, 0.4, 1.05], [CUESTA, 0, 0]),   // aletas delanteras
    ];
  }
  function detalles() {
    const lamas = [[1.06, -1.0], [1.0, -1.3], [0.95, -1.6]].map(([y, z]) => caja(OSCURO, [0, y, z], [0.9, 0.04, 0.12], [-0.18, 0, 0]));
    return [
      ...lamas,
      caja(OSCURO, [0, 0.27, 2.18], [2.0, 0.07, 0.34]), caja(OSCURO, [-1.02, 0.31, 0], [0.12, 0.12, 2.1]), caja(OSCURO, [1.02, 0.31, 0], [0.12, 0.12, 2.1]),   // faldón y estribos
      caja(OSCURO, [0, 0.36, -2.2], [1.7, 0.2, 0.2]), caja(OSCURO, [0, 0.9, -2.1], [1.95, 0.05, 0.3]),   // difusor y alerón
      caja(OSCURO, [-1.05, 0.6, -0.95], [0.06, 0.2, 0.6]), caja(OSCURO, [1.05, 0.6, -0.95], [0.06, 0.2, 0.6]),   // tomas de aire
      caja(FARO, [-0.72, 0.515, 1.9], [0.46, 0.04, 0.3], [CUESTA, 0, 0]), caja(FARO, [0.72, 0.515, 1.9], [0.46, 0.04, 0.3], [CUESTA, 0, 0]),   // faros rasgados
      caja(PILOTO, [0, 0.7, -2.25], [1.8, 0.07, 0.06]),   // una sola tira de luz detrás
      caja(LETRERO, [0, 1.24, -0.3], [0.8, 0.24, 0.36]), caja(LETRERO, [-0.4, 1.12, 0.3], [0.16, 0.6, 0.1], [0.5, 0, 0]), caja(LETRERO, [0.4, 1.12, 0.3], [0.16, 0.6, 0.1], [0.5, 0, 0]),   // letrero y orejas de conejo
    ];
  }
  function ruedas() {
    const piezas = [];
    for (const x of [-1, 1]) for (const [z, r] of [[1.42, 0.37], [-1.45, 0.42]]) piezas.push(cil(RUEDA, [x * 0.92, r, z], r, 0.38, 14), cil(LLANTA, [x * 0.97, r, z], r * 0.57, 0.34, 8));
    return piezas;
  }
  const piezasDeportivo = color => [...carroceria(color), ...detalles(), ...ruedas()];

  return { COCHES, de, siguiente, prisma, piezasDeportivo };
})();

;
// Fans Of Taxi · TERRENO: la altura «natural» del mundo (sin carreteras): la montaña en medio, con su cima redondeada y sus crestas; las
// tres ciudades, cada una sobre su meseta ondulada (hay cuestas) que baja al terreno por su falda; colinas suaves fuera; y el mar donde
// no hay tierra. CIUDAD aplana el terreno bajo las carreteras a partir de esto. Sin DOM ni three: se prueba con Node.
'use strict';
const TERRENO = (() => {
  const M = TAXI.mundo, MO = M.montaña;
  const suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // los rectángulos de las ciudades (centro a `distancia` de la montaña en su dirección)
  const ciudades = M.ciudades.map(c => {
    const mitadX = (c.nx * (M.manzana + M.calle) + M.calle) / 2, mitadZ = (c.nz * (M.manzana + M.calle) + M.calle) / 2;
    const cx = MO.x + c.dir[0] * M.distancia, cz = MO.z + c.dir[1] * M.distancia;
    return { ...c, cx, cz, x0: cx - mitadX, z0: cz - mitadZ, x1: cx + mitadX, z1: cz + mitadZ };
  });
  // distancia desde fuera de un rectángulo (0 dentro)
  const fuera = (c, x, z) => Math.hypot(Math.max(c.x0 - x, 0, x - c.x1), Math.max(c.z0 - z, 0, z - c.z1));
  // la meseta de una ciudad: su base más ondas (cuestas de verdad) más una inclinación general
  function meseta(c, x, z) {
    const u = (x - c.cx) / 400, v = (z - c.cz) / 400;
    return c.base + M.ondas * (Math.sin(u * 2.1 + 0.4) * Math.cos(v * 1.7 + 1.1) + 0.6 * Math.sin((u + v) * 3.3)) + M.ondas * 0.9 * (u * c.dir[1] - v * c.dir[0]);
  }
  function montaña(x, z) {
    const dx = x - MO.x, dz = z - MO.z, r = Math.hypot(dx, dz);
    if (r >= MO.radio) return 0;
    const t = 1 - r / MO.radio, a = Math.atan2(dz, dx);
    const crestas = 1 + 0.1 * Math.sin(a * 5 + 1) * (1 - t) + 0.05 * Math.sin(a * 11);
    return MO.alto * t * t * (3 - 2 * t) * crestas;
  }
  const colinas = (x, z) => M.colinas * (Math.sin(x / 230 + 1) * Math.sin(z / 190) + 0.5 * Math.sin(x / 90 + z / 110));
  // altura natural, con tierra o mar
  function natural(x, z) {
    let h = montaña(x, z) + colinas(x, z), peso = 0, hc = 0;
    for (const c of ciudades) { const w = 1 - suave(0, c.falda, fuera(c, x, z)); if (w > 0) { hc += meseta(c, x, z) * w; peso += w; } }
    if (peso > 0) h = lerp(h, hc / Math.max(1, peso), Math.min(1, peso));
    return h;
  }
  // ¿es tierra? 1 dentro de las ciudades (y su falda), en la montaña y cerca; 0 en el mar. Las carreteras añaden la suya en CIUDAD
  function tierra(x, z) {
    let t = 1 - suave(MO.radio + 40, MO.radio + 160, Math.hypot(x - MO.x, z - MO.z));
    for (const c of ciudades) t = Math.max(t, 1 - suave(c.falda * 0.5, c.falda * 0.5 + 90, fuera(c, x, z)));
    return t;
  }
  const ciudadEn = (x, z) => ciudades.find(c => x >= c.x0 && x <= c.x1 && z >= c.z0 && z <= c.z1) || null;
  return { ciudades, natural, tierra, montaña, suave, fuera, ciudadEn };
})();

;
// Fans Of Taxi · MANZANAS: genera una ciudad: sus líneas de calle (de anchuras distintas: circunvalación, avenidas, calles y callejones,
// a distancias irregulares), qué tramos existen (los que faltan unen celdas en manzanas de formas distintas), los cruces como nodos
// del grafo, y por cada celda su barrio, sus edificios o su parque. La circunvalación tiene las esquinas curvas (la celda de la esquina
// es un parque). También los túneles bajo las dos avenidas: cada boca es una trinchera en su propia celda, junto a la circunvalación,
// al lado de la avenida (nunca en medio de una calle). No sabe de alturas ni de three: CIUDAD le da nodo() y une(). Se prueba con Node.
'use strict';
const MANZANAS = (() => {
  const M = TAXI.mundo;
  const ANCHO = { anillo: 16, avenida: 22, calle: 12, callejon: 7 };
  // los barrios: colores, alturas, parques y cómo se reparten los edificios en una celda
  const BARRIOS = {
    madriguera: { nombre: 'La Madriguera', colores: [0x7ee04a, 0xffb347, 0xff9fd0, 0xffe58a, 0x9be7ff], altura: [4, 9], parque: 0.4, suelo: '#5e5a6c', celda: 22 },
    centro: { nombre: 'Centro', colores: [0x5a7fd6, 0x8a6fe0, 0x4fc3d9, 0x6a5a86, 0x3e6fb0, 0xc46ba8], altura: [12, 40], parque: 0.08, suelo: '#5b5668', celda: 20 },
    industrial: { nombre: 'Zona industrial', colores: [0xff7a1a, 0x9a8f9e, 0xb0532a, 0x7c7788, 0xd9a441], altura: [7, 13], parque: 0.04, suelo: '#4f4a5a', celda: 60 },
    puerto: { nombre: 'Puerto de Phony', colores: [0xff4b5c, 0x2e8bff, 0xffcb3d, 0x7ee04a, 0xff7a1a, 0xfff6ea], altura: [2.6, 8], parque: 0, suelo: '#44405a', celda: 9, contenedores: true },
    tecnologica: { nombre: 'Ciudad IAhorro', colores: [0x4fc3d9, 0xfff6ea, 0x9be7ff, 0xcdb9ea, 0x2e8bff], altura: [18, 60], parque: 0.12, suelo: '#6a6680', celda: 26 },
    aeropuerto: { nombre: 'Aeropuerto de drones', colores: [0xcdb9ea, 0xfff6ea], altura: [9, 12], parque: 0, suelo: '#3a3648', celda: 0 },
  };
  const barrioDe = (c, fx, fz) => c.id === 'bahia' ? (fx < 0.3 ? 'madriguera' : 'centro') : c.id === 'puerto' ? (fx > 0.68 ? 'puerto' : 'industrial') : (fz < 0.3 ? 'aeropuerto' : 'tecnologica');

  const BORDE = 100;   // el primer y el último tramo miden esto: ahí caben la trinchera del túnel y la curva de la esquina
  // las líneas de un eje: desde la circunvalación hasta la otra, a saltos irregulares; dos avenidas; algún callejón
  function lineas(largo, azar) {
    const l = [{ pos: ANCHO.anillo / 2, tipo: 'anillo' }];
    let pos = ANCHO.anillo / 2 + BORDE;
    const saltos = [36, 40, 46, 52, 58, 66, 78];
    const fin = largo - ANCHO.anillo / 2 - BORDE;
    while (pos < fin - 30) { l.push({ pos, tipo: azar() < 0.2 ? 'callejon' : 'calle' }); pos += saltos[(azar() * saltos.length) | 0]; }
    l.push({ pos: fin, tipo: 'calle' });
    l.push({ pos: largo - ANCHO.anillo / 2, tipo: 'anillo' });
    for (const f of [0.36, 0.68]) {   // la línea más cercana a cada tercio es avenida
      let mejor = null; for (const q of l) if (q.tipo !== 'anillo' && (!mejor || Math.abs(q.pos - largo * f) < Math.abs(mejor.pos - largo * f))) mejor = q;
      if (mejor) mejor.tipo = 'avenida';
    }
    for (const q of l) q.ancho = ANCHO[q.tipo];
    return l;
  }

  // genera una ciudad en su rectángulo: `g` da nodo(x, z, extra) y une(a, b, ancho, tipo)
  function generar(c, azar, g) {
    const lx = lineas(c.x1 - c.x0, azar), lz = lineas(c.z1 - c.z0, azar);
    const NX = lx.length, NZ = lz.length;
    // tramos abiertos: por filas (entre columnas i e i+1 en la fila j) y por columnas
    const abierto = t => t === 'anillo' || t === 'avenida' || azar() < (t === 'calle' ? 0.84 : 0.45);
    const filas = [], cols = [];   // filas[j][i]: tramo de la línea z=j entre x=i y x=i+1; cols[i][j]: tramo de la línea x=i entre z=j y z=j+1
    for (let j = 0; j < NZ; j++) { filas[j] = []; for (let i = 0; i < NX - 1; i++) filas[j][i] = abierto(lz[j].tipo); }
    for (let i = 0; i < NX; i++) { cols[i] = []; for (let j = 0; j < NZ - 1; j++) cols[i][j] = abierto(lx[i].tipo); }
    const avX = lx.findIndex(q => q.tipo === 'avenida'), avZ = lz.findIndex(q => q.tipo === 'avenida');
    // las esquinas de la circunvalación son curvas: el cruce de la esquina no existe (luego se traza el arco)
    filas[0][0] = filas[0][NX - 2] = filas[NZ - 1][0] = filas[NZ - 1][NX - 2] = false;
    cols[0][0] = cols[0][NZ - 2] = cols[NX - 1][0] = cols[NX - 1][NZ - 2] = false;
    // nodos: los cruces con algún tramo; que todos se alcancen desde la circunvalación (si no, se abren tramos)
    const grado = (i, j) => (i > 0 && filas[j][i - 1]) + (i < NX - 1 && filas[j][i]) + (j > 0 && cols[i][j - 1]) + (j < NZ - 1 && cols[i][j]);
    for (let pasada = 0; pasada < 6; pasada++) {
      const visto = new Set(), cola = ['1,0']; visto.add('1,0');
      while (cola.length) {
        const [i, j] = cola.shift().split(',').map(Number);
        const vec = []; if (i > 0 && filas[j][i - 1]) vec.push([i - 1, j]); if (i < NX - 1 && filas[j][i]) vec.push([i + 1, j]); if (j > 0 && cols[i][j - 1]) vec.push([i, j - 1]); if (j < NZ - 1 && cols[i][j]) vec.push([i, j + 1]);
        for (const [a, b] of vec) { const k = a + ',' + b; if (!visto.has(k)) { visto.add(k); cola.push(k); } }
      }
      let arreglado = 0;
      for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) if (grado(i, j) > 0 && !visto.has(i + ',' + j)) {
        if (i > 0 && visto.has((i - 1) + ',' + j)) filas[j][i - 1] = true; else if (i < NX - 1 && visto.has((i + 1) + ',' + j)) filas[j][i] = true;
        else if (j > 0 && visto.has(i + ',' + (j - 1))) cols[i][j - 1] = true; else if (j < NZ - 1 && visto.has(i + ',' + (j + 1))) cols[i][j] = true;
        arreglado++;
      }
      if (!arreglado) break;
    }
    const nodos = [];
    for (let i = 0; i < NX; i++) { nodos[i] = []; for (let j = 0; j < NZ; j++) nodos[i][j] = grado(i, j) > 0 ? g.nodo(c.x0 + lx[i].pos, c.z0 + lz[j].pos, { ciudad: c.indice, i, j, tipo: lx[i].tipo === 'anillo' || lz[j].tipo === 'anillo' ? 'anillo' : 'calle' }) : null; }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX - 1; i++) if (filas[j][i]) g.une(nodos[i][j], nodos[i + 1][j], lz[j].ancho, lz[j].tipo);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ - 1; j++) if (cols[i][j]) g.une(nodos[i][j], nodos[i][j + 1], lx[i].ancho, lx[i].tipo);
    // las esquinas: un cuarto de círculo de radio BORDE entre los dos cruces vecinos de la esquina; la del medio es «la esquina» para los enlaces
    const esquinas = [];
    for (const [ci, cj] of [[0, 0], [NX - 1, 0], [0, NZ - 1], [NX - 1, NZ - 1]]) {
      const sx = ci === 0 ? -1 : 1, sz = cj === 0 ? -1 : 1, ii = ci === 0 ? 1 : NX - 2, jj = cj === 0 ? 1 : NZ - 2;
      const A = nodos[ii][cj], B = nodos[ci][jj]; if (!A || !B) continue;
      const cx = c.x0 + lx[ii].pos, cz = c.z0 + lz[jj].pos, R = BORDE;
      let prev = A; const arco = [];
      for (let k = 1; k < 5; k++) { const th = Math.PI / 2 * k / 5; const n = g.nodo(cx + sx * R * Math.sin(th), cz + sz * R * Math.cos(th), { ciudad: c.indice, tipo: 'anillo', esquina: true }); g.une(prev, n, ANCHO.anillo, 'anillo'); arco.push(n); prev = n; }
      g.une(prev, B, ANCHO.anillo, 'anillo');
      esquinas.push(arco[1]);
    }
    // las celdas: entre líneas; qué lados dan a calle; su barrio y sus edificios
    const celdas = [], A = M.acera;
    for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NZ - 1; j++) {
      const x0 = c.x0 + lx[i].pos + lx[i].ancho / 2, x1 = c.x0 + lx[i + 1].pos - lx[i + 1].ancho / 2, z0 = c.z0 + lz[j].pos + lz[j].ancho / 2, z1 = c.z0 + lz[j + 1].pos - lz[j + 1].ancho / 2;
      const lados = { izq: cols[i][j], der: cols[i + 1][j], arriba: filas[j][i], abajo: filas[j + 1][i] };   // ¿da a calle?
      const fx = ((x0 + x1) / 2 - c.x0) / (c.x1 - c.x0), fz = ((z0 + z1) / 2 - c.z0) / (c.z1 - c.z0);
      const b = barrioDe(c, fx, fz), B = BARRIOS[b];
      const torre = c.id === 'bahia' && Math.abs(fx - 0.5) < 0.07 && Math.abs(fz - 0.5) < 0.07 && !celdas.some(q => q.torre);
      const esquina = (i === 0 || i === NX - 2) && (j === 0 || j === NZ - 2);   // la celda de una esquina curva: parque dentro del arco
      const boca = (avZ >= 0 && j === avZ && (i === 0 || i === NX - 2)) || (avX >= 0 && i === avX && (j === 0 || j === NZ - 2));   // ahí va la trinchera del túnel
      const m = { ciudad: c.indice, i, j, x0, z0, x1, z1, lados, barrio: b, parque: esquina || (!torre && !boca && azar() < B.parque), edificios: [], arboles: [], torre, esquina, boca };
      m.muro = { x0: x0 + (lados.izq ? A : 0), z0: z0 + (lados.arriba ? A : 0), x1: x1 - (lados.der ? A : 0), z1: z1 - (lados.abajo ? A : 0) };   // dentro de la acera
      const w = m.muro.x1 - m.muro.x0, d = m.muro.z1 - m.muro.z0, cx = (m.muro.x0 + m.muro.x1) / 2, cz = (m.muro.z0 + m.muro.z1) / 2;
      if (w < 6 || d < 6 || boca) { celdas.push(m); continue; }
      if (esquina) { const ex = c.x0 + lx[i === 0 ? 1 : NX - 2].pos, ez = c.z0 + lz[j === 0 ? 1 : NZ - 2].pos; for (let k = 0; k < 14; k++) { const x = lerp(m.muro.x0 + 2, m.muro.x1 - 2, azar()), z = lerp(m.muro.z0 + 2, m.muro.z1 - 2, azar()); if (Math.hypot(x - ex, z - ez) < BORDE - 12) m.arboles.push({ x, z, radio: lerp(1.6, 2.6, azar()), alto: lerp(4, 7, azar()) }); } }
      else if (m.torre) { m.edificios.push({ x: cx, z: cz, w: 26, d: 26, h: 90, color: 0x1d3f8a }, { x: cx, z: cz, w: Math.min(w, 40), d: Math.min(d, 40), h: 8, color: 0x2e8bff }); }
      else if (m.parque) { const n = Math.max(3, (w * d / 260) | 0); for (let k = 0; k < n; k++) m.arboles.push({ x: lerp(m.muro.x0 + 2, m.muro.x1 - 2, azar()), z: lerp(m.muro.z0 + 2, m.muro.z1 - 2, azar()), radio: lerp(1.6, 2.6, azar()), alto: lerp(4, 7, azar()) }); }
      else if (B.celda === 0) { if (azar() < 0.4) m.edificios.push({ x: cx, z: cz, w: w * 0.45, d: d * 0.6, h: lerp(B.altura[0], B.altura[1], azar()), color: pick(B.colores) }); }   // el aeropuerto: pista abierta y algún hangar
      else {
        // una rejilla de edificios según el tamaño de la celda; en el centro, a veces, un patio
        const na = Math.max(1, Math.round(w / B.celda)), nc = Math.max(1, Math.round(d / B.celda)), la = w / na, lc = d / nc;
        for (let a = 0; a < na; a++) for (let q = 0; q < nc; q++) {
          if (na > 2 && nc > 2 && a > 0 && a < na - 1 && q > 0 && q < nc - 1 && azar() < 0.7) continue;
          if (B.contenedores && azar() < 0.3) continue;
          const ew = la * lerp(0.7, 0.95, azar()), ed = lc * lerp(0.7, 0.95, azar());
          m.edificios.push({ x: m.muro.x0 + la * (a + 0.5), z: m.muro.z0 + lc * (q + 0.5), w: ew, d: ed, h: lerp(B.altura[0], B.altura[1], azar()), color: pick(B.colores) });
        }
      }
      celdas.push(m);
    }
    // los túneles: bajo cada avenida, desde la primera calle hasta la última (la superficie queda entera); se cruzan en el centro.
    // Cada boca es una trinchera en la celda de al lado, junto a la circunvalación: del cruce con la circunvalación sale un ramal corto
    // a la trinchera, que baja a lo largo de la celda (paralela a la avenida) y al fondo entra bajo tierra y vuelve al eje de la avenida
    const tuneles = [], bajo = () => -10;   // profundidad del túnel bajo la calle
    const lado = ANCHO.avenida / 2 + M.acera + 8;   // la trinchera va a este lado del eje de la avenida
    function tunel(horizontal, idx) {
      const L = horizontal ? lx : lz, pos = (horizontal ? lz : lx)[idx].pos;
      // el fondo de cada trinchera queda dentro de su celda (antes de la primera calle); de ahí al eje del túnel, una S suave bajo tierra
      const sB0 = L[1].pos - L[1].ancho / 2 - 4, sB1 = L[L.length - 2].pos + L[L.length - 2].ancho / 2 + 4;
      const s0 = sB0 + 2 * lado, s1 = sB1 - 2 * lado, puntos = [s0];
      for (let s = s0 + 60; s < s1 - 30; s += 60) puntos.push(s);
      puntos.push(s1);
      const otra = L.findIndex(q => q.tipo === 'avenida');   // el cruce con el otro túnel: bajo la avenida de este eje
      const cruce = otra >= 0 ? L[otra].pos : -1;
      if (cruce > s0 && cruce < s1) { const k = puntos.findIndex(p => p > cruce); puntos.splice(k, 0, cruce); for (let q = puntos.length - 1; q > 0; q--) if (puntos[q] - puntos[q - 1] < 14 && puntos[q] !== cruce) puntos.splice(q, 1); else if (puntos[q] - puntos[q - 1] < 14) puntos.splice(q - 1, 1); }
      const punto = (s, t) => horizontal ? [c.x0 + s, c.z0 + pos + t] : [c.x0 + pos + t, c.z0 + s];
      let prev = null; const cadena = [];
      for (const s of puntos) {
        const [x, z] = punto(s, 0); let n;
        if (s === cruce) n = g.compartido('cruce-' + c.indice) || g.compartido('cruce-' + c.indice, g.nodo(x, z, { ciudad: c.indice, tipo: 'tunel', bajo: bajo() }));
        else n = g.nodo(x, z, { ciudad: c.indice, tipo: 'tunel', bajo: bajo() });
        if (prev) g.une(prev, n, 12, 'tunel');
        cadena.push(n); prev = n;
      }
      // las bocas: una trinchera por extremo, a un lado de la avenida, que sube hasta la circunvalación
      for (const [u, dir] of [[cadena[0], -1], [cadena[cadena.length - 1], 1]]) {
        const P = horizontal ? nodos[dir < 0 ? 0 : NX - 1][idx] : nodos[idx][dir < 0 ? 0 : NZ - 1];   // el cruce de la avenida con la circunvalación
        const sP = L[dir < 0 ? 0 : L.length - 1].pos, sU = dir < 0 ? s0 : s1, linea = L[dir < 0 ? 1 : L.length - 2];   // de sB a u, una S de 2 × lado a lo largo
        const sT = sP - dir * (ANCHO.anillo / 2 + 16), sB = sU + dir * 2 * lado;   // de la boca (arriba) al fondo (abajo), hacia dentro de la ciudad
        const [tx, tz] = punto(sT, lado), T = g.nodo(tx, tz, { ciudad: c.indice, tipo: 'rampa', bajo: 0 });
        g.une(P, T, ANCHO.calle, 'calle');   // el ramal del cruce a la boca
        let q = T; const n = 3, tramo = [T];
        for (let k = 1; k <= n; k++) { const [x, z] = punto(lerp(sT, sB, k / n), lado); const m = g.nodo(x, z, { ciudad: c.indice, tipo: 'rampa', bajo: bajo() * k / n, boca: k === n }); g.une(q, m, 12, 'rampa'); q = m; tramo.push(m); }
        // la S: tramos cortos que giran poco en cada nudo (sin salas: el tubo sigue entero, sin paredes cruzadas)
        const N = 12;
        for (let k = 1; k < N; k++) { const [x, z] = punto(lerp(sB, sU, k / N), lado * (1 + Math.cos(Math.PI * k / N)) / 2); const m = g.nodo(x, z, { ciudad: c.indice, tipo: 'tunel', bajo: bajo() }); g.une(q, m, 12, 'tunel'); q = m; tramo.push(m); }
        g.une(q, u, 12, 'tunel');
        if (dir < 0) cadena.unshift(...tramo); else cadena.push(...tramo.reverse());
      }
      tuneles.push(cadena);
    }
    if (avZ >= 0 && nodos[0][avZ] && nodos[NX - 1][avZ]) tunel(true, avZ);
    if (avX >= 0 && nodos[avX][0] && nodos[avX][NZ - 1]) tunel(false, avX);
    return { lx, lz, nodos, celdas, tuneles, esquinas, NX, NZ };
  }
  return { generar, BARRIOS, ANCHO };
})();

;
// Fans Of Taxi · CARRETERAS: lo que hay fuera de las ciudades: los enlaces rectos entre ciudades (el triángulo), las tres carreteras de
// montaña en zigzag que suben desde cada ciudad a su mirador, la vuelta de la cima que une los tres miradores, el río que baja de la
// montaña al mar entre dos ciudades (con un puente donde lo cruza una carretera) y los árboles y rocas del campo. Recibe de CIUDAD
// las funciones de crear nodos y aristas. Sin DOM ni three.
'use strict';
const CARRETERAS = (() => {
  const M = TAXI.mundo, MO = M.montaña;
  const angulo = (x, z) => Math.atan2(z - MO.z, x - MO.x);

  // --- el río: una polilínea desde cerca de la cima hasta el borde sur del mundo, serpenteando; ancho creciente; cauce que solo baja
  function rio() {
    const puntos = [];
    for (let z = MO.z + 200; z <= M.largo + 40; z += 40) {
      const t = (z - MO.z - 200) / (M.largo - MO.z - 200);
      puntos.push({ x: MO.x + 70 * Math.sin((z - MO.z) / 130) + 40 * Math.sin((z - MO.z) / 47), z, ancho: lerp(18, 46, t) });
    }
    let h = Infinity;
    for (const p of puntos) { h = Math.min(h, TERRENO.natural(p.x, p.z) - 5); p.y = h; }
    puntos[puntos.length - 1].y = Math.min(puntos[puntos.length - 1].y, M.nivelMar - 1);
    for (let i = puntos.length - 2; i >= 0; i--) if (puntos[i].y < puntos[i + 1].y) puntos[i].y = puntos[i + 1].y;   // nunca sube cauce abajo
    return puntos;
  }
  // distancia de un punto a la polilínea del río y la altura del cauce ahí
  function cauce(puntos, x, z) {
    let mejor = { d: Infinity, y: 0, ancho: 0 };
    for (let i = 0; i < puntos.length - 1; i++) {
      const a = puntos[i], b = puntos[i + 1];
      if (Math.abs(z - (a.z + b.z) / 2) > 60) continue;
      const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1);
      const d = Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
      if (d < mejor.d) mejor = { d, y: lerp(a.y, b.y, t), ancho: lerp(a.ancho, b.ancho, t) };
    }
    return mejor;
  }

  // --- los enlaces: de una esquina de una ciudad a una esquina de otra, rectos, lejos de la montaña
  function enlaces(ciudades, g) {
    const lista = [];
    for (let a = 0; a < ciudades.length; a++) for (let b = a + 1; b < ciudades.length; b++) {
      const A = ciudades[a], B = ciudades[b];
      let mejor = null;
      for (const ca of A.esquinas) for (const cb of B.esquinas) {
        const dx = cb.x - ca.x, dz = cb.z - ca.z, L = Math.hypot(dx, dz);
        const dM = Math.abs((MO.x - ca.x) * dz - (MO.z - ca.z) * dx) / L;   // distancia del centro de la montaña a la recta
        if (dM < MO.radio + 140) continue;   // la S se acerca hasta 60 m más
        if (!mejor || L < mejor.L) mejor = { ca, cb, L };
      }
      if (!mejor) continue;
      // sale de cada esquina en perpendicular (hacia fuera de la ciudad), y entre medias hace una S suave
      const salida = (c, C) => { const dx = c.x - C.cx, dz = c.z - C.cz, d = Math.hypot(dx, dz); return g.nodo(c.x + dx / d * 70, c.z + dz / d * 70, { tipo: 'enlace' }); };
      const sa = salida(mejor.ca, A), sb = salida(mejor.cb, B);
      const L = Math.hypot(sb.x - sa.x, sb.z - sa.z), ux = (sb.x - sa.x) / L, uz = (sb.z - sa.z) / L, n = Math.max(2, Math.round(L / 50)), cadena = [mejor.ca, sa];
      const amp = Math.min(60, L * 0.08) * ((a + b) % 2 ? -1 : 1);
      for (let k = 1; k < n; k++) { const t = k / n, s = amp * Math.sin(t * Math.PI * 2) * Math.sin(t * Math.PI); cadena.push(g.nodo(lerp(sa.x, sb.x, t) - uz * s, lerp(sa.z, sb.z, t) + ux * s, { tipo: 'enlace' })); }
      cadena.push(sb, mejor.cb);
      suaviza(cadena, 2);
      for (let k = 0; k < cadena.length - 1; k++) g.une(cadena[k], cadena[k + 1], M.anchoEnlace, 'enlace');
      lista.push(cadena);
    }
    return lista;
  }
  // alisa las alturas de una cadena (los extremos se quedan)
  function suaviza(cadena, veces) {
    for (let v = 0; v < veces; v++) { const y = cadena.map(n => n.y); for (let k = 1; k < cadena.length - 1; k++) cadena[k].y = (y[k - 1] + y[k] * 2 + y[k + 1]) / 4; }
  }

  // --- la montaña: desde el nodo de circunvalación más cercano al pie, un zigzag hasta la vuelta de la cima; en lo alto, los miradores
  function montaña(ciudades, g) {
    const subidas = [], miradores = [], Z = MO;
    const anguloCima = [];
    for (const c of ciudades) {
      const pie = { x: Z.x + c.dir[0] * Z.radio, z: Z.z + c.dir[1] * Z.radio };
      let S = null; for (const n of c.anillo) if (!S || Math.hypot(n.x - pie.x, n.z - pie.z) < Math.hypot(S.x - pie.x, S.z - pie.z)) S = n;
      // primero recto hacia la montaña hasta un radio que deja fuera toda la ciudad (el círculo se mete en las esquinas); luego el zigzag
      const rS = Math.hypot(S.x - Z.x, S.z - Z.z), r0 = Math.min(rS - 30, TERRENO.fuera(c, Z.x, Z.z) - 25), ux = (S.x - Z.x) / rS, uz = (S.z - Z.z) / rS;
      const a0 = angulo(S.x, S.z);
      const recto = rS - r0;
      const punto = t => { const a = a0 + Z.zigzag * Math.sin(2 * Math.PI * Z.legs * t), r = lerp(r0, Z.cima, t); return { x: Z.x + Math.cos(a) * r, z: Z.z + Math.sin(a) * r }; };
      // nodos cada `paso` metros de recorrido
      const cadena = [S]; let prev = { x: S.x, z: S.z }, acum = 0, total = 0;
      const puntos = [];
      for (let s = Z.paso; s < recto - Z.paso * 0.5; s += Z.paso) puntos.push({ x: Z.x + ux * (rS - s), z: Z.z + uz * (rS - s), s });
      total = recto; prev = punto(0);
      for (let t = 0.0005; t <= 1; t += 0.0005) { const p = punto(Math.min(1, t)); const d = Math.hypot(p.x - prev.x, p.z - prev.z); acum += d; total += d; prev = p; if (acum >= Z.paso) { acum = 0; puntos.push({ ...p, s: total }); } }
      const fin = punto(1); puntos.push({ ...fin, s: total });
      for (const p of puntos) cadena.push(g.nodo(p.x, p.z, { tipo: 'montaña', s: p.s }));
      const yFin = Z.cimaAlto;
      for (const n of cadena) if (n.s !== undefined) n.y = lerp(S.y, yFin, n.s / total);   // la altura sube con el recorrido: pendiente constante
      for (let k = 0; k < cadena.length - 1; k++) g.une(cadena[k], cadena[k + 1], M.anchoMontaña, 'montaña');
      const cima = cadena[cadena.length - 1]; cima.tipo = 'cima';
      anguloCima.push({ a: angulo(cima.x, cima.z), n: cima, ciudad: c });
      subidas.push(cadena);
    }
    // la vuelta de la cima: nodos repartidos más los finales de las subidas, unidos en orden de ángulo
    const vuelta = anguloCima.map(q => ({ a: q.a, n: q.n }));
    for (let k = 0; k < 24; k++) { const a = -Math.PI + (k + 0.5) * Math.PI * 2 / 24; if (vuelta.some(q => Math.abs(q.a - a) < 0.2)) continue; vuelta.push({ a, n: g.nodo(Z.x + Math.cos(a) * Z.cima, Z.z + Math.sin(a) * Z.cima, { tipo: 'cima' }) }); }
    vuelta.sort((p, q) => p.a - q.a);
    for (const q of vuelta) q.n.y = Z.cimaAlto;
    for (let k = 0; k < vuelta.length; k++) g.une(vuelta[k].n, vuelta[(k + 1) % vuelta.length].n, M.anchoMontaña, 'cima');
    // los miradores: una terraza hacia fuera desde cada final de subida, mirando a su ciudad
    for (const q of anguloCima) {
      const r = Z.cima + Z.mirador + 8, x = Z.x + Math.cos(q.a) * r, z = Z.z + Math.sin(q.a) * r;
      const m = g.nodo(x, z, { tipo: 'mirador' }); m.y = Z.cimaAlto; g.une(q.n, m, Z.mirador * 2, 'mirador');
      miradores.push({ x, z, y: Z.cimaAlto, radio: Z.mirador, nodo: m, ciudad: q.ciudad, nombre: 'Mirador de ' + q.ciudad.nombre, ang: q.a });
    }
    return { subidas, vuelta: vuelta.map(q => q.n), miradores };
  }

  // --- árboles (pinos) y rocas fuera de las ciudades, por celdas, lejos de las carreteras y del río
  function campo(azar, distCarretera, enRio) {
    const O = M.objetos, lista = [];
    for (let x = O.celda / 2; x < M.ancho; x += O.celda) for (let z = O.celda / 2; z < M.largo; z += O.celda) {
      if (TERRENO.ciudadEn(x, z) || TERRENO.tierra(x, z) < 0.6) continue;
      const n = (azar() * (O.porCelda + 1)) | 0;
      for (let k = 0; k < n; k++) {
        const px = x + (azar() - 0.5) * O.celda, pz = z + (azar() - 0.5) * O.celda;
        if (TERRENO.tierra(px, pz) < 0.6 || distCarretera(px, pz) < O.lejosDeCarretera || enRio(px, pz) || TERRENO.ciudadEn(px, pz)) continue;
        const h = TERRENO.natural(px, pz);
        if (h > M.nieve + 10) continue;
        if (h > M.roca - 20 && azar() < 0.7) lista.push({ tipo: 'roca', x: px, z: pz, radio: lerp(1.8, 4.2, azar()), alto: lerp(2, 5, azar()) });
        else lista.push({ tipo: 'pino', x: px, z: pz, radio: lerp(1.6, 2.6, azar()), alto: lerp(6, 11, azar()) });
      }
    }
    return lista;
  }
  return { rio, cauce, enlaces, montaña, campo, suaviza };
})();

;
// Fans Of Taxi · FUENTES DEL MAPA: de dónde sale el mundo. CIUDAD (ciudad.js) monta encima los índices, alturas, obstáculos y
// trozos, sin saber de qué fuente viene: hoy, la ciudad generada (aquí) o el circuito de pruebas (mapas/pruebas.js); mañana, un
// fichero publicado con el mapa ya hecho.
//
// Una fuente da: ancho y largo (m), su terreno { natural, tierra, ciudadEn, ciudades }, construir(g, azar) → { ciudades, rio,
// enlaces, monte } (los nudos y tramos los crea con g.nodo y g.une), campo(azar, distCarretera, enRio) (árboles y rocas) y
// salida(ciudad) → { x, z, ang } (dónde empieza el coche y hacia dónde mira).
'use strict';
const FUENTES = {};

FUENTES.ciudad = {
  nombre: 'ciudad',
  ancho: TAXI.mundo.ancho,
  largo: TAXI.mundo.largo,
  terreno: TERRENO,
  construir(g, azar) {
    const ciudades = TERRENO.ciudades.map((c, indice) => {
      const r = MANZANAS.generar({ ...c, indice }, azar, g);
      const anillo = g.nodos.filter(n => n.ciudad === indice && n.tipo === 'anillo');
      return { ...c, indice, ...r, anillo, nodo: (i, j) => r.nodos[i] && r.nodos[i][j] };
    });
    const rio = CARRETERAS.rio();
    const enlaces = CARRETERAS.enlaces(ciudades, g);
    const monte = CARRETERAS.montaña(ciudades, g);
    return { ciudades, rio, enlaces, monte };
  },
  campo: (azar, distCarretera, enRio) => CARRETERAS.campo(azar, distCarretera, enRio),
  salida(ciudad) {   // en Bahía Microblizz, a 22 m de un cruce del centro, por su carril
    const c = ciudad.ciudades[0], n = c.nodo(4, 4) || c.anillo[0], v = ciudad.nodos[n.vecinos[0]];
    const ang = Math.atan2(v.x - n.x, v.z - n.z), carril = ciudad.carril(n, v);
    return { x: n.x + Math.sin(ang) * 22 + carril.ox, z: n.z + Math.cos(ang) * 22 + carril.oz, ang };
  },
};

// ?mapa=pruebas abre el circuito de pruebas (solo en desarrollo o en la alfa)
FUENTES.elegida = () => {
  const pide = typeof location !== 'undefined' && new URLSearchParams(location.search).get('mapa');
  const probador = typeof NUCLEO !== 'undefined' && (NUCLEO.desarrollo || NUCLEO.alfa);
  if (pide === 'pruebas' && FUENTES.pruebas && (probador || typeof FUENTES.forzada !== 'undefined')) return FUENTES.pruebas;
  return FUENTES[FUENTES.forzada] || FUENTES.ciudad;
};

;
// Fans Of Taxi · CIRCUITO DE PRUEBAS (?mapa=pruebas, solo en desarrollo y en la alfa): un mapa pequeño con un ejemplo de cada tipo
// de carretera, todos conectados, para probarlos sin recorrer la ciudad. Cada ESTACIÓN tiene su número, un punto de reaparición y
// un botón en el menú para ir a ella (pruebas-menu.js).
//
// El terreno: llano, con una colina suave (las cuestas), una alta (el túnel, las horquillas y el mirador) y una ladera al este (la
// calle que la rodea sin inclinarse de lado), y mar alrededor. Las carreteras se describen con puntos con nombre; la altura de cada
// nudo es la del terreno salvo en el túnel y su trinchera. Al este, las piezas de la ciudad nueva (docs/taxi/CIUDAD-NUEVA.md):
// rotondas, plazas, el cruce en A, la calle en ladera y los dos centros comerciales; cada una con su estación.
'use strict';
FUENTES.pruebas = (() => {
  const ANCHO = 2176, LARGO = 1280, BASE = 3, PROFUNDO = -8, TRAMOS_TRINCHERA = 6;
  const ANCHOS = { calle: 12, anillo: 16, montaña: 11, rampa: 12, tunel: 12 };

  // --- el terreno
  const COLINA_SUAVE = { x: 330, z: 330, radio: 300, alto: 24 };
  const COLINA_ALTA = { x: 1100, z: 330, radio: 200, alto: 42 };
  const LADERA = { x: 1900, z: 200, radio: 150, alto: 60 };   // a 110 m del centro, unos 25° de pendiente
  const campana = u => (u >= 1 ? 0 : (1 + Math.cos(Math.PI * u)) / 2);
  const colina = (c, x, z) => c.alto * campana(Math.hypot(x - c.x, z - c.z) / c.radio);
  const natural = (x, z) => BASE + colina(COLINA_SUAVE, x, z) + colina(COLINA_ALTA, x, z) + colina(LADERA, x, z);
  const tierra = (x, z) => clamp((Math.min(x, z, ANCHO - x, LARGO - z) - 20) / 40, 0, 1);
  const terreno = { natural, tierra, ciudadEn: () => null, ciudades: [] };

  // --- las estaciones: número, nombre, dónde se reaparece y hacia dónde se mira
  // (las pruebas largas tienen una a cada lado; `y` solo hace falta bajo tierra, para elegir el túnel y no el suelo de encima)
  const estaciones = [
    { nombre: 'Cruce plano', x: 200, z: 795, hacia: [200, 860] },
    { nombre: 'Bajada que se bifurca', x: 330, z: 400, hacia: [330, 520] },
    { nombre: 'Bifurcación desde abajo', x: 420, z: 760, hacia: [420, 650] },
    { nombre: 'Salida en mitad de una rampa', x: 390, z: 330, hacia: [480, 330] },
    { nombre: 'Rampa desde abajo', x: 620, z: 330, hacia: [480, 330] },
    { nombre: 'Curva con salida', x: 690, z: 860, hacia: [760, 860] },
    { nombre: 'Curva desde el norte', x: 775, z: 580, hacia: [760, 660] },
    { nombre: 'Horquillas y mirador', x: 1040, z: 720, hacia: [1170, 520] },
    { nombre: 'Mirador hacia abajo', x: 1112, z: 361, hacia: [1050, 375] },
    { nombre: 'Túnel con cruce', x: 825, z: 330, hacia: [880, 330] },
    { nombre: 'Túnel desde el este', x: 1340, z: 376, hacia: [1330, 330] },
    { nombre: 'Túnel desde el norte', x: 1040, z: 71, hacia: [1100, 50] },
    { nombre: 'Cruce bajo tierra', x: 1100, z: 280, y: PROFUNDO, hacia: [1100, 330] },
    { nombre: 'Rampa de salto y puente', x: 230, z: 860, hacia: [420, 860] },
    { nombre: 'Puente y salto desde el este', x: 620, z: 860, hacia: [420, 860] },
    { nombre: 'Rotonda grande', x: 1610, z: 560, hacia: [1660, 560] },
    { nombre: 'Rotonda pequeña', x: 1684, z: 438, hacia: [1660, 316] },
    { nombre: 'Cruce en A', x: 1630, z: 300, hacia: [1580, 300] },
    { nombre: 'Cruce en A desde arriba', x: 1612, z: 170, hacia: [1500, 100] },
    { nombre: 'Plaza redonda', x: 1770, z: 560, hacia: [1855, 560] },
    { nombre: 'Plaza cuadrada', x: 1700, z: 630, hacia: [1700, 715] },
    { nombre: 'Calle en ladera', x: 1750, z: 286, hacia: [1805, 255] },
    { nombre: 'Calle en ladera desde el este', x: 2050, z: 286, hacia: [1995, 255] },
    { nombre: 'Rampa a la azotea', x: 1370, z: 1000, hacia: [1370, 1060] },
    { nombre: 'Azotea del centro comercial', x: 1478, z: 1060, y: BASE + 8, hacia: [1530, 1060] },
    { nombre: 'Bajada al aparcamiento subterráneo', x: 1850, z: 975, hacia: [1850, 1000] },
    { nombre: 'Aparcamiento subterráneo', x: 1830, z: 1135, y: PROFUNDO, hacia: [1830, 1110] },
  ];
  estaciones.forEach((e, i) => { e.numero = i + 1; });

  function construir(g) {
    const nombrados = {};
    // un nudo con nombre (se crea una vez); `y` fija la altura (túnel y trinchera)
    const nudo = (nombre, x, z, extra = {}) => nombrados[nombre] || (nombrados[nombre] = g.nodo(x, z, extra));
    const une = (a, b, tipo, extra = {}) => { g.une(a, b, extra.ancho || ANCHOS[tipo], tipo); Object.assign(g.aristas[g.aristas.length - 1], extra); };
    const cadena = (lista, tipo) => { for (let i = 0; i < lista.length - 1; i++) une(lista[i], lista[i + 1], tipo); return lista; };

    // 1 · cruce plano, con brazos al oeste y al sur
    const C1 = nudo('C1', 200, 860), N1 = nudo('N1', 200, 770);
    une(C1, nudo('W1', 110, 860), 'calle'); une(C1, nudo('S1', 200, 950), 'calle'); une(C1, N1, 'calle');

    // 2 · bajada desde lo alto de la colina suave que se bifurca en dos
    const cima = nudo('cima', 330, 330), F = nudo('F', 330, 520);
    une(cima, F, 'calle');
    const L = nudo('L', 240, 650), R = nudo('R', 420, 650);
    une(F, L, 'calle'); une(F, R, 'calle'); une(L, N1, 'calle');

    // 7 · la recta del sur: rampa de salto y puente sobre el río; 4 · curva de media vuelta con una salida en su mitad
    const P1 = nudo('P1', 420, 860), P2 = nudo('P2', 640, 860);
    une(C1, P1, 'anillo', { salto: true }); une(R, P1, 'calle'); une(P1, P2, 'anillo');
    const curva = [nudo('K0', 760, 860)];
    for (let k = 1; k <= 8; k++) { const a = Math.PI / 2 - (k * Math.PI) / 8; curva.push(nudo('K' + k, 760 + Math.cos(a) * 100, 760 + Math.sin(a) * 100)); }
    une(P2, curva[0], 'anillo'); cadena(curva, 'anillo');
    const salida = cadena([curva[4], nudo('S4a', 1000, 780), nudo('S4b', 1200, 720), nudo('S4c', 1380, 560)], 'calle');

    // 3 · rampa que baja de la cima hacia el este, con una salida en su mitad
    const X3 = nudo('X3', 480, 330), E3 = nudo('E3', 650, 330);
    une(cima, X3, 'calle'); une(X3, E3, 'calle');
    const norte = cadena([X3, nudo('X3a', 560, 230), nudo('X3b', 700, 180), nudo('X3c', 900, 120)], 'calle');

    // 6 · túnel bajo la colina alta, de oeste a este, con un cruce bajo tierra y un ramal al norte; cada boca es una trinchera
    const J6 = nudo('J6', 800, 330);
    une(E3, J6, 'calle'); une(curva[8], nudo('K9', 790, 500), 'anillo'); une(nombrados.K9, J6, 'anillo');
    const trinchera = (prefijo, arriba, boca) => {   // de arriba (en la calle) a la boca (al fondo); devuelve la boca
      const tramo = [arriba];
      for (let k = 1; k <= TRAMOS_TRINCHERA; k++) {
        const t = k / TRAMOS_TRINCHERA, x = lerp(arriba.x, boca[0], t), z = lerp(arriba.z, boca[1], t);
        tramo.push(nudo(prefijo + k, x, z, { tipo: 'rampa', y: lerp(arriba.y, PROFUNDO, t), boca: k === TRAMOS_TRINCHERA }));
      }
      cadena(tramo, 'rampa');
      return tramo[tramo.length - 1];
    };
    const tunel = () => ({ tipo: 'tunel', y: PROFUNDO });
    const T6o = nudo('T6o', 870, 330, { tipo: 'rampa', y: natural(870, 330) });
    const T6e = nudo('T6e', 1330, 330, { tipo: 'rampa', y: natural(1330, 330) });
    const T6n = nudo('T6n', 1100, 50, { tipo: 'rampa', y: natural(1100, 50) });
    une(J6, T6o, 'calle'); une(T6e, salida[salida.length - 1], 'calle'); une(T6n, norte[norte.length - 1], 'calle');
    const bocaO = trinchera('BO', T6o, [970, 330]), bocaE = trinchera('BE', T6e, [1230, 330]), bocaN = trinchera('BN', T6n, [1100, 150]);
    const X6 = nudo('X6', 1100, 330, tunel());
    cadena([bocaO, nudo('U1', 1035, 330, tunel()), X6, nudo('U2', 1165, 330, tunel()), bocaE], 'tunel');
    cadena([X6, nudo('U3', 1100, 235, tunel()), bocaN], 'tunel');

    // 5 · horquillas por la cara sur de la colina alta hasta un mirador en lo alto (sale de la salida de la curva)
    const zig = cadena([salida[1], nudo('Z1', 1170, 520), nudo('Z2', 1030, 470), nudo('Z3', 1165, 420), nudo('Z4', 1050, 375)], 'montaña');
    const alto = natural(1115, 360), M = nudo('M', 1115, 360, { tipo: 'mirador', y: alto });
    une(zig[zig.length - 1], M, 'mirador', { ancho: 28 });
    const miradores = [{ x: M.x, z: M.z, y: alto, radio: 14, nodo: M, ciudad: null, nombre: 'Mirador de Pruebas', ang: -Math.PI / 2 }];

    // el río que pasa bajo la recta del sur
    const rio = [];
    for (let z = 600; z <= LARGO + 40; z += 40) rio.push({ x: 530 + 12 * Math.sin(z / 70), z, ancho: 24, y: BASE - 5 });

    piezasDelEste(nudo, une, cadena, nombrados.S4c);
    const edificios = centrosComerciales({ nudo, une, cadena, trinchera }, nombrados);
    return { ciudades: [], rio, enlaces: [], monte: { subidas: [zig], vuelta: [], miradores }, edificios };
  }

  // --- las piezas de la ciudad nueva, al este. Rotondas y plazas redondas son un anillo de tramos rectos (girando poco en cada nudo,
  // así van en inglete); cada calle que llega se une a un nudo del anillo, que pasa a ser un cruce. Las rotondas son de un solo
  // sentido (`unico`), el contrario a las agujas del reloj visto desde arriba con el norte arriba (se circula por la derecha)
  const RONDA = {
    grande: { x: 1700, z: 560, radio: 40, lados: 12, ancho: 14, unico: true },
    pequeña: { x: 1660, z: 300, radio: 16, lados: 8, ancho: 9, unico: true },
    plaza: { x: 1900, z: 560, radio: 45, lados: 12, ancho: 12, unico: false },
  };
  const PLAZA_CUADRADA = { x: 1700, z: 760, lado: 90 };
  const RADIO_LADERA = 110;   // la calle que rodea la ladera va a esta distancia de su centro: siempre a la misma altura

  // el anillo; devuelve sus nudos por rumbo: e (este), s (sur, +z), o (oeste), n (norte)
  function anillo(prefijo, r, nudo, une) {
    const lista = [];
    for (let k = 0; k < r.lados; k++) { const a = (k / r.lados) * Math.PI * 2; lista.push(nudo(prefijo + k, r.x + Math.cos(a) * r.radio, r.z + Math.sin(a) * r.radio)); }
    // de cada nudo al anterior en ángulo: con +z al sur, es ir de este a norte a oeste a sur
    lista.forEach((n, k) => une(lista[(k + 1) % lista.length], n, 'calle', { ancho: r.ancho, unico: r.unico }));
    const cuarto = r.lados / 4;
    return { e: lista[0], s: lista[cuarto], o: lista[2 * cuarto], n: lista[3 * cuarto] };
  }

  function piezasDelEste(nudo, une, cadena, S4c) {
    const grande = anillo('RG', RONDA.grande, nudo, une), pequeña = anillo('RP', RONDA.pequeña, nudo, une), plaza = anillo('PR', RONDA.plaza, nudo, une);

    // la recta que llega del circuito, y la rotonda grande con sus cuatro salidas
    const G0 = nudo('G0', 1600, 560);
    une(S4c, G0, 'calle'); une(G0, grande.o, 'calle');
    une(grande.n, pequeña.s, 'calle');
    une(grande.e, plaza.o, 'calle');

    // la plaza cuadrada: cuatro esquinas (giran 90°, así que son cruces) y el lado norte partido en dos para la calle que llega en T
    const { x, z, lado } = PLAZA_CUADRADA, m = lado / 2;
    const NO = nudo('QNO', x - m, z - m), NE = nudo('QNE', x + m, z - m), SE = nudo('QSE', x + m, z + m), SO = nudo('QSO', x - m, z + m);
    const QN = nudo('QN', x, z - m), QE = nudo('QE', x + m, z);
    cadena([NO, QN, NE, QE, SE, SO, NO], 'calle');
    une(grande.s, QN, 'calle');
    cadena([G0, nudo('G1', 1570, 680), SO], 'calle');

    // de la plaza redonda: al sur, una diagonal hasta la plaza cuadrada; al este, una calle que vuelve por el sur hasta su esquina
    cadena([plaza.s, nudo('PS', 1900, 700), QE], 'calle');
    const PE = nudo('PE', 2010, 560);
    une(plaza.e, PE, 'calle');
    cadena([PE, nudo('PE1', 2010, 800), nudo('PE2', 1880, 880), SE], 'calle');

    // el cruce en A: dos calles que se juntan en ángulo agudo (unos 28°) en la salida oeste de la rotonda pequeña, con un travesaño
    // entre ellas y sus pies unidos por arriba, hasta la salida norte de la rotonda
    const vertice = nudo('AV', 1580, 300), pie1 = nudo('AP1', 1420, 150), pie2 = nudo('AP2', 1500, 100);
    const medio = (p, q, nombre) => nudo(nombre, (p.x + q.x) / 2, (p.z + q.z) / 2);
    const A1 = medio(vertice, pie1, 'AM1'), A2 = medio(vertice, pie2, 'AM2');
    une(pequeña.o, vertice, 'calle');
    cadena([vertice, A1, pie1], 'calle'); cadena([vertice, A2, pie2], 'calle'); une(A1, A2, 'calle');
    cadena([pie1, pie2, nudo('N7', 1660, 200), pequeña.n], 'calle');

    // la calle en ladera: un arco a RADIO_LADERA del centro de la colina por su cara sur (de 150° a 30°), sin cuesta ni inclinación de
    // lado; sus dos extremos bajan en línea recta, ladera abajo (la única cuesta, a lo largo, ~11 %)
    const arco = [];
    for (let k = 0; k <= 8; k++) {
      const a = ((150 - k * 15) * Math.PI) / 180;
      arco.push(nudo('LA' + k, LADERA.x + Math.cos(a) * RADIO_LADERA, LADERA.z + Math.sin(a) * RADIO_LADERA));
    }
    cadena(arco, 'calle');
    const pie = (a, nombre) => nudo(nombre, LADERA.x + Math.cos(a) * 200, LADERA.z + Math.sin(a) * 200);
    cadena([pequeña.e, pie((150 * Math.PI) / 180, 'LO'), arco[0]], 'calle');
    cadena([arco[arco.length - 1], pie((30 * Math.PI) / 180, 'LE'), nudo('LE1', 2060, 450), PE], 'calle');
  }

  // los centros comerciales, al sur de las plazas, en una calle que va de la plaza cuadrada a la vuelta del este: uno con azotea (la
  // rampa sale de esa calle por el oeste) y otro con sótano (la trinchera baja hacia el sur desde la calle)
  function centrosComerciales(h, nombrados) {
    const V0 = h.nudo('V0', 1370, 960), V1 = h.nudo('V1', 1655, 960), V2 = h.nudo('V2', 1850, 960), V3 = h.nudo('V3', 2010, 960);
    h.cadena([V0, V1, V2, V3], 'calle');
    h.une(nombrados.QSO, V1, 'calle'); h.une(nombrados.PE1, V3, 'calle');
    const arriba = CENTROS.conAzotea(h, 'CA', { x: 1500, z: 1060, ancho: 60, fondo: 40, base: BASE });
    h.une(V0, arriba.pie, 'calle');
    const abajo = CENTROS.conSotano(h, 'CS', { x: 1850, z: 1130, ancho: 60, fondo: 50, base: BASE, profundo: PROFUNDO, arriba: V2 });
    return [arriba.edificio, abajo.edificio];
  }

  // árboles y rocas: en las isletas de las rotondas y en los parques de las plazas (una roca grande hace de monumento)
  function campo() {
    const lista = [], pino = (x, z) => lista.push({ tipo: 'pino', x, z, radio: 2, alto: 8 }), roca = (x, z, radio, alto) => lista.push({ tipo: 'roca', x, z, radio, alto });
    const corona = (c, r, n, fase = 0) => { for (let k = 0; k < n; k++) { const a = fase + (k / n) * Math.PI * 2; pino(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r); } };
    roca(RONDA.grande.x, RONDA.grande.z, 4, 6); corona(RONDA.grande, 18, 6, 0.3);
    pino(RONDA.pequeña.x, RONDA.pequeña.z);
    roca(RONDA.plaza.x, RONDA.plaza.z, 3, 5); corona(RONDA.plaza, 22, 8, 0.2);
    for (const dx of [-22, 22]) for (const dz of [-22, 22]) pino(PLAZA_CUADRADA.x + dx, PLAZA_CUADRADA.z + dz);
    roca(PLAZA_CUADRADA.x, PLAZA_CUADRADA.z, 3, 4);
    return lista;
  }

  // se empieza en la estación 1
  const salida = () => ({ x: estaciones[0].x, z: estaciones[0].z, ang: anguloDe(estaciones[0]) });
  const anguloDe = e => Math.atan2(e.hacia[0] - e.x, e.hacia[1] - e.z);
  for (const e of estaciones) e.ang = anguloDe(e);

  return { nombre: 'pruebas', ancho: ANCHO, largo: LARGO, terreno, estaciones, construir, campo, salida };
})();

;
// Fans Of Taxi · CENTROS COMERCIALES: las dos piezas con aparcamiento, como nudos y tramos del grafo más el edificio.
//   · Con azotea: una rampa elevada (tramo «viaducto», con pretiles y sin terreno debajo) sube por un lado hasta la azotea, que es
//     un tramo de viaducto tan ancho como el edificio y cerrado por pretiles. El edificio es una caja maciza justo debajo.
//   · Con sótano: una trinchera baja desde la calle hasta un portal junto al edificio, y dentro hay una planta de túneles en anillo
//     (sus cruces son salas: las paredes entre pasillos hacen de pilares). Encima, el edificio.
// Dominio puro (sin DOM ni three): la fuente del mapa lo llama al construir. Las cifras viven aquí para que todos sean iguales.
'use strict';
const CENTROS = (() => {
  const ALTO_AZOTEA = 8;      // metros de la calle a la azotea
  const LARGO_RAMPA = 100;    // con 8 m de subida, un 8 % de media (algo más en el centro: los extremos son llanos)
  const ANCHO_RAMPA = 10;
  const LLANO = 6;            // la rampa sale de la calle y llega a la azotea en horizontal
  const ALTO_CON_SOTANO = 12;
  const MARGEN_PLANTA = 10;   // de la fachada al eje de los pasillos del sótano
  const COLORES = { azotea: 0x7a5aa8, sotano: 0x3f7fa8 };

  // h: { nudo(nombre, x, z, extra), une(a, b, tipo, extra), cadena(lista, tipo), trinchera(prefijo, arriba, boca) }
  // La rampa entra por el oeste, en el eje del edificio; devuelve el nudo de abajo (para unirlo a una calle) y el edificio
  function conAzotea(h, nombre, { x, z, ancho, fondo, base }) {
    const oeste = x - ancho / 2, y = base + ALTO_AZOTEA;
    const pie = h.nudo(nombre + 'R0', oeste - LARGO_RAMPA, z, { llano: LLANO });
    const arriba = h.nudo(nombre + 'R1', oeste, z, { tipo: 'viaducto', y, llano: LLANO });
    const fondoAzotea = h.nudo(nombre + 'R2', x + ancho / 2, z, { tipo: 'viaducto', y });
    h.une(pie, arriba, 'viaducto', { ancho: ANCHO_RAMPA });
    h.une(arriba, fondoAzotea, 'viaducto', { ancho: fondo, azotea: true });
    return { pie, azotea: { x, z, y }, edificio: { x, z, w: ancho, d: fondo, h: ALTO_AZOTEA - 0.05, color: COLORES.azotea } };
  }

  // la trinchera baja desde `arriba` (un nudo de calle) hacia el sur hasta un portal junto a la fachada norte
  function conSotano(h, nombre, { x, z, ancho, fondo, base, profundo, arriba }) {
    const norte = z - fondo / 2;
    const inicio = h.nudo(nombre + 'T0', arriba.x, arriba.z + 40, { tipo: 'rampa', y: base });
    h.une(arriba, inicio, 'calle');
    const boca = h.trinchera(nombre + 'B', inicio, [x, norte - 10]);
    const sala = (n, px, pz) => h.nudo(nombre + n, px, pz, { tipo: 'tunel', y: profundo });
    const x0 = x - ancho / 2 + MARGEN_PLANTA, x1 = x + ancho / 2 - MARGEN_PLANTA, z0 = norte + MARGEN_PLANTA, z1 = z + fondo / 2 - MARGEN_PLANTA;
    const entrada = sala('S0', x, z0);
    h.une(boca, entrada, 'tunel');
    h.cadena([entrada, sala('S1', x1, z0), sala('S2', x1, z1), sala('S3', x0, z1), sala('S4', x0, z0), entrada], 'tunel');
    return { entrada, edificio: { x, z, w: ancho, d: fondo, h: ALTO_CON_SOTANO, color: COLORES.sotano } };
  }

  return { ALTO_AZOTEA, conAzotea, conSotano };
})();

;
// Fans Of Taxi · PERFIL: a qué altura va la calzada en cada punto de cada tramo. Dominio puro (sin DOM ni three), se prueba en Node.
//
// Cómo se atan los tramos sin pliegues ni escalones:
//   · Cada CRUCE (tres calles o más) tiene un PLANO: pasa por el nudo con la inclinación que mejor encaja con las pendientes de todas
//     sus calles (mínimos cuadrados). Puede bajar con la calle (una bajada que se bifurca) o inclinarse de lado. Junto al cruce, cada
//     calle va sobre ese plano (también de lado a lado), así todas se encuentran en la boca a la misma altura.
//   · Una HORQUILLA (dos tramos que vuelven casi hacia atrás) también tiene plano: cerca del nudo las dos rectas se solapan, y si
//     cada una llevara su pendiente quedaría un escalón entre ellas. Sobre el plano, el mismo sitio tiene la misma altura.
//   · Una ESQUINA (dos tramos con un giro cerrado) también: ahí las cintas cortan los tramos y ponen un polígono de cruce, que va
//     sobre el plano; si los tramos siguieran con su pendiente hasta el nudo, al llegar al polígono habría un escalón.
//   · Un MIRADOR (fin de carretera con explanada redonda) es horizontal en toda la explanada, y la cuesta llega hasta su borde.
//   · Un nudo con `llano` (metros) es horizontal en ese tramo a cada lado: así la rampa de un centro comercial llega a la azotea sin
//     doblarla (la media de pendientes de un nudo de paso la levantaría).
//   · En los demás nudos de paso (dos tramos, una curva) la pendiente sigue continua: la media de la que trae y la que lleva.
//   · En esos nudos de paso las cintas cortan los dos tramos en INGLETE, por la bisectriz. La distancia al nudo se mide hasta esa
//     línea (no en perpendicular al eje): sobre ella vale 0 en los dos tramos, así que de lado a lado los dos dan la altura del nudo
//     y no queda escalón en la cara de dentro de la curva (en una cuesta, medio metro).
//   · Entre un extremo y otro, la altura pasa del uno al otro con una curva suave (sin quiebros en las juntas).
// Los túneles y las trincheras tienen cruces horizontales: sus paredes y techos son horizontales.
'use strict';
const PERFIL = (() => {
  const LLANO_ANTES = 4;            // metros sobre el plano del cruce más allá de su borde
  const CUESTA_MINIMA = 0.4;        // la transición ocupa al menos esta parte del tramo
  const PENDIENTE_MAXIMA_CRUCE = 0.12;
  const ANGULO_HORQUILLA = 1.2;     // radianes: si los dos tramos salen del nudo más juntos que esto, es una horquilla
  const GIRO_ESQUINA = 1.2;         // radianes: con más giro, las cintas cortan los tramos y ponen un cruce (CINTAS.geometria)
  // en una horquilla las dos rectas van una al lado de la otra, una subiendo y otra bajando: el plano que las une se inclina de lado
  // pendiente / sin(apertura / 2), más que un cruce (con un 9 % de cuesta y 45 grados de apertura, un 23 %)
  const PENDIENTE_MAXIMA_HORQUILLA = 0.3;

  const suave = u => u * u * (3 - 2 * u);
  const esSubterraneo = e => e.tipo === 'tunel' || e.tipo === 'rampa';

  function crear(nodos, aristas) {
    const tramosDe = new Map(nodos.map(n => [n.id, []]));
    for (const e of aristas) { tramosDe.get(e.a).push(e); tramosDe.get(e.b).push(e); }
    const otro = (e, n) => nodos[e.a === n.id ? e.b : e.a];
    const pendienteHacia = (e, n) => (otro(e, n).y - n.y) / e.largo;   // subiendo desde n por e
    const esCruce = n => tramosDe.get(n.id).length >= 3;
    // el ángulo entre las dos salidas de un nudo de paso (pi en una recta, pequeño en una horquilla)
    function aperturaDe(n) {
      const [e, f] = tramosDe.get(n.id), a = otro(e, n), b = otro(f, n);
      const d = Math.abs(Math.atan2(a.x - n.x, a.z - n.z) - Math.atan2(b.x - n.x, b.z - n.z)) % (2 * Math.PI);
      return d > Math.PI ? 2 * Math.PI - d : d;
    }
    const esHorquilla = n => tramosDe.get(n.id).length === 2 && aperturaDe(n) < ANGULO_HORQUILLA;
    const esEsquina = n => tramosDe.get(n.id).length === 2 && aperturaDe(n) <= Math.PI - GIRO_ESQUINA;
    const esMirador = n => n.tipo === 'mirador';
    const tienePlano = n => esCruce(n) || esEsquina(n) || esMirador(n) || n.llano > 0;

    // la inclinación (gx, gz) del plano de un cruce: la que mejor explica la pendiente con la que sale cada calle
    function planoDe(n) {
      const tramos = tramosDe.get(n.id);
      if (tramos.some(esSubterraneo) || esMirador(n) || n.llano > 0) return [0, 0];
      let xx = 0, xz = 0, zz = 0, bx = 0, bz = 0;
      for (const e of tramos) {
        const o = otro(e, n), dx = (o.x - n.x) / e.largo, dz = (o.z - n.z) / e.largo, p = pendienteHacia(e, n);
        xx += dx * dx; xz += dx * dz; zz += dz * dz; bx += dx * p; bz += dz * p;
      }
      const det = xx * zz - xz * xz;
      if (Math.abs(det) < 1e-6) return [0, 0];
      let gx = (bx * zz - bz * xz) / det, gz = (xx * bz - xz * bx) / det;
      const g = Math.hypot(gx, gz);
      const maxima = esHorquilla(n) ? PENDIENTE_MAXIMA_HORQUILLA : PENDIENTE_MAXIMA_CRUCE;
      if (g > maxima) { gx *= maxima / g; gz *= maxima / g; }
      return [gx, gz];
    }

    // la pendiente con la que el tramo e sale del nudo de paso n (continua con la del otro tramo)
    function pendienteDePaso(n, e) {
      const tramos = tramosDe.get(n.id), propia = pendienteHacia(e, n);
      if (tramos.length !== 2 || n.plano) return propia;
      const siguiente = tramos[0] === e ? tramos[1] : tramos[0];
      return (propia - pendienteHacia(siguiente, n)) / 2;
    }

    // cuántos metros de cada tramo van sobre el plano de su cruce
    function llanoEn(n, e) {
      if (n.llano > 0) return n.llano;
      if (esMirador(n)) return e.ancho / 2 + LLANO_ANTES / 2;   // la explanada (CINTAS.cruce.explanada) tiene de radio medio ancho
      if (esHorquilla(n)) return e.ancho / (2 * Math.sin(aperturaDe(n) / 2)) + LLANO_ANTES;   // hasta donde las dos rectas dejan de solaparse
      if (!esCruce(n) && !esEsquina(n)) return 0;
      let mitad = 0;
      for (const o of tramosDe.get(n.id)) if (o !== e) mitad = Math.max(mitad, o.ancho / 2);
      return mitad + LLANO_ANTES;
    }

    // el inglete de un tramo en un nudo de paso sin plano: { ux, uz } (el eje, saliendo del nudo) y { mx, mz } (la bisectriz)
    function ingleteEn(n, e) {
      const tramos = tramosDe.get(n.id);
      if (n.plano || tramos.length !== 2) return null;
      const f = tramos[0] === e ? tramos[1] : tramos[0], o = otro(e, n), q = otro(f, n);
      const ux = (o.x - n.x) / e.largo, uz = (o.z - n.z) / e.largo, vx = (q.x - n.x) / f.largo, vz = (q.z - n.z) / f.largo;
      const dx = ux - vx, dz = uz - vz, d = Math.hypot(dx, dz) || 1;
      return { ux, uz, mx: -dz / d, mz: dx / d };
    }
    // metros desde el nudo hasta (x, z) a lo largo del eje del tramo, contados desde la bisectriz
    function desdeInglete(n, g, x, z) {
      const px = x - n.x, pz = z - n.z, base = g.ux * g.mz - g.uz * g.mx;
      return Math.abs(base) < 0.2 ? px * g.ux + pz * g.uz : (px * g.mz - pz * g.mx) / base;
    }

    for (const n of nodos) n.plano = tienePlano(n) ? planoDe(n) : null;
    for (const e of aristas) {
      let la = llanoEn(nodos[e.a], e), lb = llanoEn(nodos[e.b], e);
      const sobra = la + lb - e.largo * (1 - CUESTA_MINIMA);
      if (sobra > 0) { const k = (la + lb - sobra) / (la + lb); la *= k; lb *= k; }
      e.perfil = { llanoA: la, llanoB: lb, pendienteA: pendienteDePaso(nodos[e.a], e), pendienteB: pendienteDePaso(nodos[e.b], e), ingleteA: ingleteEn(nodos[e.a], e), ingleteB: ingleteEn(nodos[e.b], e) };
    }

    // la altura del plano de un cruce en (x, z) (horizontal si el nudo no es un cruce)
    function enPlano(n, x, z) {
      const [gx, gz] = n.plano || [0, 0];
      return n.y + gx * (x - n.x) + gz * (z - n.z);
    }
    // la altura que da un extremo del tramo en el punto (x, z), a s metros de ese extremo
    function desdeExtremo(n, pendiente, x, z, s) {
      return n.plano ? enPlano(n, x, z) : n.y + pendiente * s;
    }

    // la altura de la calzada del tramo e en el punto (x, z) (puede estar a un lado del eje o en la boca del cruce)
    function alturaEn(e, x, z) {
      const a = nodos[e.a], b = nodos[e.b], L = e.largo, p = e.perfil;
      const s0 = ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / L;
      // cerca de cada extremo con inglete, la distancia se mide desde su bisectriz; entre medias se pasa de una a otra
      const sA = p.ingleteA ? desdeInglete(a, p.ingleteA, x, z) : s0, sB = p.ingleteB ? L - desdeInglete(b, p.ingleteB, x, z) : s0;
      const s = clamp(lerp(sA, sB, clamp(s0 / L, 0, 1)), 0, L);
      const ya = desdeExtremo(a, p.pendienteA, x, z, s), yb = desdeExtremo(b, p.pendienteB, x, z, L - s);
      const u = clamp((s - p.llanoA) / Math.max(0.01, L - p.llanoA - p.llanoB), 0, 1);
      return lerp(ya, yb, suave(u));
    }
    // la altura en el eje del tramo, a la fracción t (0 en a, 1 en b)
    function alturaCentro(e, t) {
      const a = nodos[e.a], b = nodos[e.b];
      return alturaEn(e, lerp(a.x, b.x, t), lerp(a.z, b.z, t));
    }

    return { alturaEn, alturaCentro, enPlano };
  }

  return { crear, GIRO_ESQUINA };
})();

;
// Fans Of Taxi · VALLAS: los quitamiedos, a los dos lados de las carreteras de fuera (tras el margen de tierra) y por fuera de la
// circunvalación. Así el mapa queda cerrado: de la carretera solo se sale al margen. Dominio puro (sin DOM ni three): recibe la red de
// carreteras y una pregunta («¿este punto pisa alguna calzada?») y devuelve los tramos de valla. Lo usa ciudad.js.
'use strict';
const VALLAS = (() => {
  // red: { nodos, aristaDe, rio, enlaces, monte, ciudades }; pisaCalzada(x, z, y): si ese punto está sobre alguna calzada a esa altura
  function crear(red, pisaCalzada) {
    const { nodos, aristaDe, rio, enlaces, monte, ciudades } = red, quitamiedos = [];
    // cada carretera es una cadena de nodos: el quitamiedos es su polilínea desplazada (en las curvas se desplaza por la bisectriz, así nunca cruza la calzada), recortada donde sale otra carretera o hay puente
    const anchoDe = (a, b) => aristaDe.get(a.id + ',' + b.id);
    // un quitamiedos nunca se mete en una calzada (pasa en el lado de dentro de las horquillas, donde las dos rectas se juntan): se
    // parte en trozos de unos 3 m y se quitan los que pisan alguna carretera a su altura
    function fueraDeCalzadas(A, B, u0, u1) {
      const n = Math.max(1, Math.ceil(Math.hypot(B.x - A.x, B.z - A.z) * (u1 - u0) / 3)), quedan = [];
      let desde = null;
      for (let k = 0; k < n; k++) {
        const v0 = lerp(u0, u1, k / n), v1 = lerp(u0, u1, (k + 1) / n), um = (v0 + v1) / 2;
        const libre = !pisaCalzada(lerp(A.x, B.x, um), lerp(A.z, B.z, um), lerp(A.nodo.y, B.nodo.y, um));
        if (libre && desde === null) desde = v0;
        if (!libre && desde !== null) { quedan.push([desde, v0]); desde = null; }
      }
      if (desde !== null) quedan.push([desde, u1]);
      return quedan;
    }
    // en una horquilla la bisectriz no sirve (la valla de fuera pasaría por la curva): la cadena se parte ahí y cada recta acaba con la suya
    const giraMucho = (a, p, b) => ((p.x - a.x) * (b.x - p.x) + (p.z - a.z) * (b.z - p.z)) / ((Math.hypot(p.x - a.x, p.z - a.z) * Math.hypot(b.x - p.x, b.z - p.z)) || 1) < -0.3;
    function vallaCadena(cadena, lados, cerrada) {
      if (!cerrada) for (let k = 1; k < cadena.length - 1; k++) if (giraMucho(cadena[k - 1], cadena[k], cadena[k + 1])) { vallaCadena(cadena.slice(0, k + 1), lados, false); vallaCadena(cadena.slice(k), lados, false); return; }
      const n = cadena.length; if (n < 2) return;
      const e0 = anchoDe(cadena[0], cadena[1]); if (!e0) return;
      const sep = e0.ancho / 2 + e0.margen + (e0.tipo === 'anillo' ? 4 : 1);   // en la circunvalación queda un arcén de 4 m
      for (const lado of lados) {
        const puntos = [];
        for (let k = 0; k < n; k++) {
          const p = cadena[k], a = cerrada ? cadena[(k - 1 + n) % n] : cadena[Math.max(0, k - 1)], b = cerrada ? cadena[(k + 1) % n] : cadena[Math.min(n - 1, k + 1)];
          let dx = b.x - a.x, dz = b.z - a.z; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;   // la tangente en p (bisectriz)
          const d1x = p.x - a.x, d1z = p.z - a.z, d2x = b.x - p.x, d2z = b.z - p.z, l1 = Math.hypot(d1x, d1z) || 1, l2 = Math.hypot(d2x, d2z) || 1;
          const cosMed = Math.max(0.5, Math.abs((d1x * d2x + d1z * d2z) / (l1 * l2) + 1) / 2);   // cuanto más cerrada la curva, más lejos queda la esquina del desplazamiento
          puntos.push({ x: p.x - dz * lado * sep / Math.sqrt(cosMed), z: p.z + dx * lado * sep / Math.sqrt(cosMed), nodo: p });
        }
        const m = cerrada ? n : n - 1;
        for (let k = 0; k < m; k++) {
          const A = puntos[k], B = puntos[(k + 1) % n], e = anchoDe(A.nodo, B.nodo); if (!e) continue;
          if (rio.length && CARRETERAS.cauce(rio, (A.x + B.x) / 2, (A.z + B.z) / 2).d < 40) continue;   // en el puente ya hay pretil
          // recortar alrededor de los cruces de este lado: donde sale otra carretera por aquí no hay valla
          let tramos = [[0, 1]];
          for (const P of [A.nodo, B.nodo]) for (const v of P.vecinos) {
            const o = nodos[v], oe = aristaDe.get(P.id + ',' + v); if (!oe || o === A.nodo || o === B.nodo || cadena.includes(o)) continue;
            const sx = -(B.z - A.z), sz = B.x - A.x; if (((o.x - P.x) * sx + (o.z - P.z) * sz) * lado < 0) continue;   // sale por el otro lado de la carretera: esta valla sigue
            // el hueco: donde la valla pasa por la franja de la otra carretera (su calzada y su margen, y 3 m más). Si sale en ángulo
            // cerrado, la cruza lejos del nudo: por eso se mira la franja entera y no solo un círculo alrededor del cruce
            const lo = Math.hypot(o.x - P.x, o.z - P.z) || 1, ux = (o.x - P.x) / lo, uz = (o.z - P.z) / lo, w = oe.ancho / 2 + oe.margen + 3;
            const lado0 = ux * (A.z - P.z) - uz * (A.x - P.x), lado1 = ux * (B.z - P.z) - uz * (B.x - P.x);   // a qué distancia del eje de la otra pasa la valla, en A y en B
            if (Math.abs(lado1 - lado0) < 1e-6) { if (Math.abs(lado0) >= w) continue; }
            const ta = Math.abs(lado1 - lado0) < 1e-6 ? 0 : Math.min((-w - lado0) / (lado1 - lado0), (w - lado0) / (lado1 - lado0)), tb = Math.abs(lado1 - lado0) < 1e-6 ? 1 : Math.max((-w - lado0) / (lado1 - lado0), (w - lado0) / (lado1 - lado0));
            const delante = t => ux * (lerp(A.x, B.x, t) - P.x) + uz * (lerp(A.z, B.z, t) - P.z);   // y que sea por delante del nudo, no por detrás
            if (Math.max(delante(clamp(ta, 0, 1)), delante(clamp(tb, 0, 1))) < -w || Math.min(delante(clamp(ta, 0, 1)), delante(clamp(tb, 0, 1))) > lo + w) continue;
            tramos = tramos.flatMap(([u0, u1]) => u1 <= ta || u0 >= tb ? [[u0, u1]] : [[u0, Math.min(u1, ta)], [Math.max(u0, tb), u1]].filter(([q0, q1]) => q1 - q0 > 0.02));
          }
          for (const [u0, u1] of tramos.flatMap(([u0, u1]) => fueraDeCalzadas(A, B, u0, u1))) {
            const q = { ax: lerp(A.x, B.x, u0), az: lerp(A.z, B.z, u0), bx: lerp(A.x, B.x, u1), bz: lerp(A.z, B.z, u1), ya: lerp(A.nodo.y, B.nodo.y, u0), yb: lerp(A.nodo.y, B.nodo.y, u1), arista: e };
            q.y0 = Math.min(A.nodo.y, B.nodo.y) - 3; q.y1 = Math.max(A.nodo.y, B.nodo.y) + 3; quitamiedos.push(q);
          }
        }
      }
    }
    for (const en of enlaces) vallaCadena(en, [-1, 1], false);
    for (const su of monte.subidas) vallaCadena(su, [-1, 1], false);
    if (monte.vuelta.length) vallaCadena(monte.vuelta, [-1, 1], true);
    for (const c of ciudades) {   // la circunvalación en orden, y solo el lado de fuera
      const inicio = c.anillo[0], orden = [inicio]; let prev = null, cur = inicio;
      for (let k = 0; k < c.anillo.length; k++) { const sig = cur.vecinos.map(v => nodos[v]).find(o => o !== prev && o.tipo === 'anillo' && o.ciudad === c.indice && o !== inicio); if (!sig) break; orden.push(sig); prev = cur; cur = sig; }
      const m = orden[1], lado = Math.sign(-(m.z - inicio.z) * (inicio.x - c.cx) + (m.x - inicio.x) * (inicio.z - c.cz)) || 1;
      vallaCadena(orden, [lado], true);
    }
    return quitamiedos;
  }
  return { crear };
})();

;
// Fans Of Taxi · CIUDAD: el mundo entero montado: las tres ciudades (MANZANAS), las carreteras de fuera y el río (CARRETERAS), todo en
// un solo grafo de cruces (nodos con altura) por el que van el tráfico, los rivales y la policía. De aquí salen la altura del suelo en
// cualquier punto (el terreno natural aplanado bajo las carreteras; el río hunde; los túneles solo cuentan para quien va dentro), qué
// suelo pisas (asfalto, acera, hierba, tierra, nieve, agua), los obstáculos cercanos (edificios, árboles, rocas, pretiles), el camino
// más corto, y los datos por trozo con los que la pantalla monta cada parte del mundo. Sin DOM ni three: se prueba con Node.
'use strict';
const CIUDAD = (() => {
  const M = TAXI.mundo, MO = M.montaña, azar = mulberry32(M.semilla);
  const FUENTE = FUENTES.elegida(), TE = FUENTE.terreno, ANCHO = FUENTE.ancho, LARGO = FUENTE.largo;   // de dónde sale el mapa
  const suave = TERRENO.suave;
  // --- el grafo
  const nodos = [], aristas = [], compartidos = {};
  const g = {
    nodo: (x, z, extra = {}) => { const n = { id: nodos.length, x, z, y: TE.natural(x, z) + (extra.bajo || 0), vecinos: [], ...extra }; nodos.push(n); return n; },
    nodos, aristas,
    une: (a, b, ancho, tipo) => { a.vecinos.push(b.id); b.vecinos.push(a.id); aristas.push({ a: a.id, b: b.id, ancho, tipo, largo: Math.hypot(a.x - b.x, a.z - b.z) }); },
    compartido: (k, n) => { if (n) compartidos[k] = n; return compartidos[k]; },
  };
  // --- las ciudades y lo de fuera (o lo que traiga la fuente)
  const { ciudades, rio, enlaces, monte, edificios = [] } = FUENTE.construir(g, azar);   // edificios: sueltos, fuera de las ciudades
  const celdas = ciudades.flatMap(c => c.celdas);
  const miradores = monte.miradores;

  // --- índices por celdas de 64 m: nodos, aristas (con su banda de influencia) y obstáculos
  const CEL = 64, NCX = Math.ceil(ANCHO / CEL) + 1, NCZ = Math.ceil(LARGO / CEL) + 1;
  const celda = (x, z) => clamp(Math.floor(x / CEL), 0, NCX - 1) * NCZ + clamp(Math.floor(z / CEL), 0, NCZ - 1);
  const iNodos = new Array(NCX * NCZ), iAristas = new Array(NCX * NCZ), iObst = new Array(NCX * NCZ);
  const mete = (indice, x0, z0, x1, z1, cosa) => { for (let i = clamp(Math.floor(x0 / CEL), 0, NCX - 1); i <= clamp(Math.floor(x1 / CEL), 0, NCX - 1); i++) for (let j = clamp(Math.floor(z0 / CEL), 0, NCZ - 1); j <= clamp(Math.floor(z1 / CEL), 0, NCZ - 1); j++) (indice[i * NCZ + j] || (indice[i * NCZ + j] = [])).push(cosa); };
  for (const n of nodos) mete(iNodos, n.x, n.z, n.x, n.z, n);
  const BANDA = { calle: [0, 30], avenida: [0, 30], callejon: [0, 20], anillo: [0, 30], enlace: [M.margen, M.fundido], montaña: [M.margen, M.fundido], cima: [M.margen, M.fundido], mirador: [0, 10], rampa: [0, 4], tunel: [0, 0], viaducto: [0, 0] };
  const alAire = e => e.tipo === 'tunel' || e.tipo === 'viaducto';   // no tocan el terreno: solo cuentan para quien va a su altura
  for (const e of aristas) {
    const a = nodos[e.a], b = nodos[e.b], [mg, fu] = BANDA[e.tipo]; e.margen = mg; e.fundido = fu; e.alcance = e.ancho / 2 + mg + fu;
    mete(iAristas, Math.min(a.x, b.x) - e.alcance, Math.min(a.z, b.z) - e.alcance, Math.max(a.x, b.x) + e.alcance, Math.max(a.z, b.z) + e.alcance, e);
  }
  // --- a qué altura va la calzada en cada punto (cruces como planos, ver perfil.js)
  const perfil = PERFIL.crear(nodos, aristas);
  const alturaArista = perfil.alturaCentro;
  // distancia de (x, z) a una arista y la altura de la carretera en ese punto
  function sobreArista(e, x, z) {
    const a = nodos[e.a], b = nodos[e.b], dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1);
    return { d: Math.hypot(x - a.x - dx * t, z - a.z - dz * t), y: perfil.alturaEn(e, x, z), t };
  }
  // la carretera que manda en un punto: la más cercana dentro de su alcance; con `yRef` (un coche), la de altura parecida (túneles)
  function carreteraEn(x, z, yRef, sinTuneles) {
    const lista = iAristas[celda(x, z)]; if (!lista) return null;
    let mejor = null, mejorD = Infinity;
    for (const e of lista) {
      if (sinTuneles && alAire(e)) continue;
      const s = sobreArista(e, x, z); if (s.d > e.alcance) continue;
      const penal = yRef !== undefined ? Math.min(60, Math.abs(s.y - yRef) * 4) : (alAire(e) ? 1000 : 0);
      if (s.d + penal < mejorD) { mejorD = s.d + penal; mejor = { e, ...s }; }
    }
    return mejor;
  }
  const distCarretera = (x, z) => { const c = carreteraEn(x, z, undefined, true); return c ? c.d : Infinity; };
  const enRio = (x, z) => { const r = CARRETERAS.cauce(rio, x, z); return r.d < r.ancho / 2; };
  // altura para un coche (las carreteras y los puentes mandan; los túneles, para quien va dentro)
  function altura(x, z, yRef) {
    // sobre una trinchera no hay terreno: el único suelo es su calzada (si no, se pisaría un suelo invisible por encima del hueco)
    const trinchera = trincheraEn(x, z);
    if (trinchera) return trinchera.y;
    const c = carreteraEn(x, z, yRef, false);
    const nat = natural(x, z);
    if (!c) return nat;
    const w = 1 - suave(c.e.ancho / 2 + c.e.margen, c.e.alcance, c.d);
    if (alAire(c.e)) return w > 0.99 ? c.y : lerp(nat, c.y, w);
    return lerp(nat, c.y, w);
  }
  // altura del terreno natural con el mar y el río (sin carreteras)
  function natural(x, z) {
    let h = TE.natural(x, z);
    const t = TE.tierra(x, z); if (t < 1) h = lerp(M.nivelMar - 2 - (1 - t) * 6, h, t);
    const r = CARRETERAS.cauce(rio, x, z);
    if (r.d < r.ancho / 2 + 22) { const w = 1 - suave(r.ancho / 2 - 4, r.ancho / 2 + 22, r.d); h = lerp(h, Math.min(h, r.y), w); }
    return h;
  }
  // altura para pintar el suelo: como la de un coche sin túneles, pero el río gana a la carretera (ahí hay un puente encima)
  // La altura del terreno que se dibuja: el natural con las carreteras de superficie encima. Túneles y trincheras no cuentan: tienen
  // su propia malla (CINTAS) y el terreno sigue por encima (sobre la trinchera se recorta, ver enTrinchera). Bajo la calzada queda
  // un poco hundido para que nunca asome a través de la cinta de asfalto.
  const BAJO_CALZADA = 0.15;
  function alturaSuelo(x, z) {
    const nat = natural(x, z);
    if (enRio(x, z)) return nat;
    const c = carreteraDeSuperficie(x, z);
    if (!c) return nat;
    const y = lerp(nat, c.y, 1 - suave(c.e.ancho / 2 + c.e.margen, c.e.alcance, c.d));
    return c.d < c.e.ancho / 2 + 0.3 ? y - BAJO_CALZADA : y;
  }
  // la carretera de superficie más cercana dentro de su alcance (ni túneles ni trincheras)
  function carreteraDeSuperficie(x, z) {
    let mejor = null;
    for (const e of iAristas[celda(x, z)] || []) {
      if (alAire(e) || e.tipo === 'rampa') continue;
      const s = sobreArista(e, x, z);
      if (s.d <= e.alcance && (!mejor || s.d < mejor.d)) mejor = { e, ...s };
    }
    return mejor;
  }
  // ¿está el punto sobre una trinchera (entre sus muros, sin contar más allá de sus extremos)? Ahí el terreno no se dibuja
  const ANCHO_EXTRA_TRINCHERA = 1.3;   // de la calzada a la cara de fuera del muro
  function trincheraEn(x, z) {
    for (const e of iAristas[celda(x, z)] || []) {
      if (e.tipo !== 'rampa') continue;
      const s = sobreArista(e, x, z);
      if (s.t > 0 && s.t < 1 && s.d <= e.ancho / 2 + ANCHO_EXTRA_TRINCHERA) return { e, ...s };
    }
    return null;
  }
  const enTrinchera = (x, z) => trincheraEn(x, z) !== null;
  // un punto de una rampa que ya está dentro de la boca (más allá del portal)
  function bajoPortal(c) {
    if (c.e.tipo !== 'rampa' || !c.e.recorte) return false;
    const a = nodos[c.e.a], b = nodos[c.e.b], [ra, rb] = c.e.recorte;
    return (b.boca && (1 - c.t) * c.e.largo <= rb) || (a.boca && c.t * c.e.largo <= ra);
  }
  // qué suelo hay: asfalto, acera, hierba, tierra, nieve, agua
  function suelo(x, z, yRef) {
    let c = carreteraEn(x, z, yRef, yRef === undefined);   // sin coche (pintar el suelo), lo de encima de los túneles
    if (c && yRef === undefined && bajoPortal(c)) c = null;
    if (c && c.d <= c.e.ancho / 2) return c.e.tipo === 'tunel' || c.e.tipo === 'rampa' ? 'tunel' : 'asfalto';
    const f = fondo(x, z);
    if (f !== 'agua' && c && c.d <= c.e.ancho / 2 + c.e.margen) return 'tierra';
    return f;
  }
  // el suelo sin carreteras: el fondo sobre el que se pintan (con su forma exacta) las carreteras y sus márgenes
  function fondo(x, z) {
    if (enRio(x, z) || TE.tierra(x, z) < 0.5) return 'agua';
    const m = manzanaEn(x, z);
    if (m) return m.parque ? 'hierba' : m.barrio === 'aeropuerto' ? 'asfalto' : 'acera';
    const h = TE.natural(x, z);
    return h > M.nieve ? 'nieve' : h > M.roca ? 'tierra' : 'hierba';
  }
  // --- las celdas de las ciudades
  function manzanaEn(x, z) {
    const c = TE.ciudadEn(x, z); if (!c) return null;
    const C = ciudades[TE.ciudades.indexOf(c)];
    let i = -1; while (i + 1 < C.lx.length && C.lx[i + 1].pos + c.x0 <= x) i++;
    let j = -1; while (j + 1 < C.lz.length && C.lz[j + 1].pos + c.z0 <= z) j++;
    if (i < 0 || j < 0 || i >= C.lx.length - 1 || j >= C.lz.length - 1) return null;
    const m = C.celdas.find(q => q.i === i && q.j === j);
    return m && x >= m.x0 && x <= m.x1 && z >= m.z0 && z <= m.z1 ? m : null;
  }
  const aristaDe = new Map(); for (const e of aristas) { aristaDe.set(e.a + ',' + e.b, e); aristaDe.set(e.b + ',' + e.a, e); }
  // --- obstáculos: edificios (cajas), árboles y rocas (círculos), y tramos (un segmento con grosor y altura: pretiles de puentes,
  // paredes de túneles y trincheras, quitamiedos). Los tramos van orientados: valen para carreteras en diagonal
  const obstaculos = [];
  const caja = (x0, z0, x1, z1, extra) => { const o = { x0, z0, x1, z1, ...extra }; obstaculos.push(o); mete(iObst, x0 - 3, z0 - 3, x1 + 3, z1 + 3, o); };
  const tramo = (ax, az, bx, bz, radio, y0, y1, extra) => { const o = { ax, az, bx, bz, radio, y0, y1, ...extra }; obstaculos.push(o); mete(iObst, Math.min(ax, bx) - radio - 3, Math.min(az, bz) - radio - 3, Math.max(ax, bx) + radio + 3, Math.max(az, bz) + radio + 3, o); return o; };
  const circulo = (x, z, radio, extra) => { const o = { x, z, radio, ...extra }; obstaculos.push(o); mete(iObst, x - radio - 3, z - radio - 3, x + radio + 3, z + radio + 3, o); };
  // edificios y árboles: desde un poco por debajo del suelo hacia arriba (los túneles pasan por debajo sin chocar)
  const pie = (...p) => Math.min(...p.map(([x, z]) => natural(x, z))) - 4;
  for (const m of celdas) {
    for (const e of m.edificios) { const x0 = e.x - e.w / 2, z0 = e.z - e.d / 2, x1 = e.x + e.w / 2, z1 = e.z + e.d / 2; caja(x0, z0, x1, z1, { edificio: true, y0: pie([x0, z0], [x1, z0], [x0, z1], [x1, z1], [e.x, e.z]), y1: 1e4 }); }
    for (const a of m.arboles) circulo(a.x, a.z, a.radio * 0.6, { y0: pie([a.x, a.z]), y1: 1e4 });
  }
  // los sueltos (centros comerciales) solo hasta su azotea: encima se aparca
  for (const e of edificios) { const x0 = e.x - e.w / 2, z0 = e.z - e.d / 2, x1 = e.x + e.w / 2, z1 = e.z + e.d / 2; caja(x0, z0, x1, z1, { edificio: true, y0: pie([x0, z0], [x1, z0], [x0, z1], [x1, z1], [e.x, e.z]), y1: natural(e.x, e.z) + e.h }); }
  const campo = FUENTE.campo(azar, distCarretera, enRio);
  for (const o of campo) circulo(o.x, o.z, o.tipo === 'roca' ? o.radio * 0.9 : o.radio * 0.5);
  // paredes de los túneles y de las rampas, a los lados de cada tramo (solo cuentan a su altura). En un cruce (con otro túnel o con la
  // circunvalación) la pared se recorta para no cortar el paso
  const paredes = [];
  const subt = t => t === 'tunel' || t === 'rampa';
  const giroEn = (n, e, o) => { const a = nodos[e.a === n.id ? e.b : e.a], b = nodos[o.a === n.id ? o.b : o.a]; return Math.abs(Math.PI - Math.abs(Math.atan2(a.x - n.x, a.z - n.z) - Math.atan2(b.x - n.x, b.z - n.z))) % (Math.PI * 2); };   // cuánto dobla la carretera en n
  // dónde se corta la pared de e en el nudo n: en un cruce o un giro cerrado, en el borde de los otros; si solo sigue otro tramo y
  // gira poco, la pared sigue (igual que las cintas, ver CINTAS.geometria)
  const recorte = (n, e) => {
    if (n.vecinos.length === 2) { const o = aristaDe.get(n.id + ',' + n.vecinos.find(v => v !== (e.a === n.id ? e.b : e.a))); if (o && giroEn(n, e, o) < 1.2) return 0; }
    let r = 0;
    for (const v of n.vecinos) { const o = aristaDe.get(n.id + ',' + v); if (o && o !== e) r = Math.max(r, o.ancho / 2 + 0.5); }
    return r;
  };
  for (const e of aristas) if (e.tipo === 'tunel' || e.tipo === 'rampa') {
    const a = nodos[e.a], b = nodos[e.b], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, y = Math.min(a.y, b.y);
    const ra = recorte(a, e), rb = recorte(b, e); if (ra + rb >= L - 1) continue;
    e.recorte = [ra, rb];
    const ax = a.x + ux * ra, az = a.z + uz * ra, bx = b.x - ux * rb, bz = b.z - uz * rb;
    for (const lado of [-1, 1]) {
      const ox = nx * lado * (e.ancho / 2 + 0.6), oz = nz * lado * (e.ancho / 2 + 0.6);
      // la pared de una trinchera (rampa) llega hasta la superficie; la de un túnel nunca asoma a la calle de encima
      const y1 = e.tipo === 'rampa' ? Math.max(natural(a.x, a.z), natural(b.x, b.z)) + 2 : Math.min(Math.max(a.y, b.y) + 6, Math.min(natural(a.x, a.z), natural(b.x, b.z)) - 2);
      paredes.push({ ...tramo(ax + ox, az + oz, bx + ox, bz + oz, 0.6, y - 2, y1, { pared: true }), arista: e });
    }
  }
  // --- quitamiedos (vallas.js): cada uno es también un obstáculo, que solo cuenta a su altura
  const pisaCalzada = (x, z, y) => (iAristas[celda(x, z)] || []).some(e => { if (alAire(e) || e.tipo === 'rampa') return false; const s = sobreArista(e, x, z); return s.d < e.ancho / 2 + 0.8 && Math.abs(s.y - y) < 4; });
  const quitamiedos = VALLAS.crear({ nodos, aristaDe, rio, enlaces, monte, ciudades }, pisaCalzada);
  for (const q of quitamiedos) tramo(q.ax, q.az, q.bx, q.bz, 0.3, q.y0, q.y1, { quitamiedos: true });
  // --- los puentes: donde una carretera de superficie cruza el río
  const puentes = [];
  for (const e of aristas) {
    if (alAire(e) || e.tipo === 'rampa') continue;
    const a = nodos[e.a], b = nodos[e.b];
    for (let i = 0; i < rio.length - 1; i++) {
      const p = rio[i], q = rio[i + 1];
      const d = (b.x - a.x) * (q.z - p.z) - (b.z - a.z) * (q.x - p.x); if (Math.abs(d) < 1e-6) continue;
      const t = ((p.x - a.x) * (q.z - p.z) - (p.z - a.z) * (q.x - p.x)) / d, u = ((p.x - a.x) * (b.z - a.z) - (p.z - a.z) * (b.x - a.x)) / d;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const x = lerp(a.x, b.x, t), z = lerp(a.z, b.z, t), ancho = lerp(p.ancho, q.ancho, u), ang = Math.atan2(b.x - a.x, b.z - a.z);
      const pu = { x, z, y: alturaArista(e, t), ang, largo: ancho + 36, ancho: e.ancho, arista: e };
      puentes.push(pu);
      // pretiles a los lados
      const s = Math.sin(ang), co = Math.cos(ang), nx = co, nz = -s;
      for (const lado of [-1, 1]) { const cx = x + nx * lado * (e.ancho / 2 + 0.5), cz = z + nz * lado * (e.ancho / 2 + 0.5); tramo(cx - s * pu.largo / 2, cz - co * pu.largo / 2, cx + s * pu.largo / 2, cz + co * pu.largo / 2, 0.4, pu.y - 2, pu.y + 2, { pretil: true }); }
    }
  }
  const cerca = (x, z) => iObst[celda(x, z)] || [];
  const libre = (x, z, y) => !cerca(x, z).some(o => (o.y0 === undefined || (y > o.y0 && y < o.y1)) && (o.x0 !== undefined ? x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 : o.ax !== undefined && distTramo(o, x, z) < o.radio + 1));
  function distTramo(o, x, z) { const dx = o.bx - o.ax, dz = o.bz - o.az, L2 = dx * dx + dz * dz || 1, t = clamp(((x - o.ax) * dx + (z - o.az) * dz) / L2, 0, 1); return Math.hypot(x - o.ax - dx * t, z - o.az - dz * t); }
  // --- consultas del grafo
  function nodosEn(x, z, rMin, rMax) {
    const lista = [], c = Math.ceil(rMax / CEL);
    const ci = clamp(Math.floor(x / CEL), 0, NCX - 1), cj = clamp(Math.floor(z / CEL), 0, NCZ - 1);
    for (let i = Math.max(0, ci - c); i <= Math.min(NCX - 1, ci + c); i++) for (let j = Math.max(0, cj - c); j <= Math.min(NCZ - 1, cj + c); j++) { const l = iNodos[i * NCZ + j]; if (l) for (const n of l) { const d = Math.hypot(n.x - x, n.z - z); if (d >= rMin && d <= rMax) lista.push(n); } }
    return lista;
  }
  function nodoCercano(x, z, yRef) {
    for (let r = 64; r <= 2048; r *= 2) {
      const l = nodosEn(x, z, 0, r); if (!l.length) continue;
      let mejor = null, mejorD = Infinity;
      for (const n of l) { const d = Math.hypot(n.x - x, n.z - z) + (yRef !== undefined ? Math.min(80, Math.abs(n.y - yRef) * 6) : (n.tipo === 'tunel' ? 40 : 0)); if (d < mejorD) { mejorD = d; mejor = n; } }
      return mejor;
    }
    return nodos[0];
  }
  // camino más corto (Dijkstra con una cola sencilla: el grafo es pequeño)
  // ¿se puede ir de un nudo a su vecino? Los tramos de un solo sentido (`unico`) solo se recorren de a a b
  const sePuede = (desde, hasta) => { const e = aristaDe.get(desde + ',' + hasta); return !!e && (!e.unico || e.a === desde); };
  function camino(desde, hasta) {
    if (desde === hasta) return [desde];
    const dist = new Map([[desde, 0]]), prev = new Map(), abierta = [desde], cerrada = new Set();
    while (abierta.length) {
      let k = 0; for (let i = 1; i < abierta.length; i++) if (dist.get(abierta[i]) < dist.get(abierta[k])) k = i;
      const n = abierta.splice(k, 1)[0]; if (n === hasta) break; cerrada.add(n);
      for (const v of nodos[n].vecinos) { if (cerrada.has(v) || !sePuede(n, v)) continue; const d = dist.get(n) + aristaDe.get(n + ',' + v).largo; if (!dist.has(v) || d < dist.get(v)) { dist.set(v, d); prev.set(v, n); if (!abierta.includes(v)) abierta.push(v); } }
    }
    if (!prev.has(hasta)) return [desde];
    const c = [hasta]; let k = hasta; while ((k = prev.get(k)) !== undefined) c.unshift(k); return c;
  }
  // el carril derecho yendo de un cruce a otro: separación según el ancho de esa calle
  function carril(a, b, lado = 1) {
    const e = aristaDe.get(a.id + ',' + b.id), sep = e ? clamp(e.ancho * 0.24, 1.6, 5.5) : M.carril;
    const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1;
    return { ox: -dz / L * sep * lado, oz: dx / L * sep * lado };
  }
  // un punto de acera de una celda con calle, cerca de un sitio si se pide
  function puntoAcera(azarFn = Math.random, cercaDe = null, radio = 400) {
    let lista = celdas.filter(m => !m.torre && (m.lados.izq || m.lados.der || m.lados.arriba || m.lados.abajo));
    if (cercaDe) { const l2 = lista.filter(m => Math.hypot((m.x0 + m.x1) / 2 - cercaDe.x, (m.z0 + m.z1) / 2 - cercaDe.z) < radio); if (l2.length) lista = l2; }
    const m = lista[(azarFn() * lista.length) | 0];
    const lados = ['izq', 'der', 'arriba', 'abajo'].filter(l => m.lados[l]); const lado = lados[(azarFn() * lados.length) | 0];
    const t = 0.15 + azarFn() * 0.7, s = M.acera * 0.45;
    const x = lado === 'izq' ? m.x0 + s : lado === 'der' ? m.x1 - s : lerp(m.x0, m.x1, t);
    const z = lado === 'arriba' ? m.z0 + s : lado === 'abajo' ? m.z1 - s : lerp(m.z0, m.z1, t);
    const mira = lado === 'izq' ? -Math.PI / 2 : lado === 'der' ? Math.PI / 2 : lado === 'arriba' ? Math.PI : 0;
    return { x, z, y: altura(x, z), mira, manzana: m };
  }
  // en qué zona estás (para el letrero al entrar)
  function zona(x, z) {
    for (const m of miradores) if (Math.hypot(m.x - x, m.z - z) < m.radio + 6) return m.nombre;
    const c = TE.ciudadEn(x, z); if (c) return c.nombre;
    if (Math.hypot(x - MO.x, z - MO.z) < MO.radio) return 'La Montaña';
    return null;
  }
  // --- rampas de salto (en la primera ciudad) y escondites (parques)
  const rampas = [];
  for (const e of aristas) { if (rampas.length >= 6) break; const a = nodos[e.a], b = nodos[e.b]; if (!(e.salto || (a.ciudad === 0 && e.tipo === 'calle')) || e.largo < 40 || rampas.some(r => Math.hypot(r.x - a.x, r.z - a.z) < 150)) continue; for (const lado of [1, -1]) { const of = carril(a, b, lado), ang = Math.atan2(b.x - a.x, b.z - a.z) + (lado < 0 ? Math.PI : 0); rampas.push({ x: (a.x + b.x) / 2 + of.ox, z: (a.z + b.z) / 2 + of.oz, ang, largo: 7, ancho: 4 }); } }   // una en cada carril: se salta en los dos sentidos
  const escondites = ciudades.flatMap(c => c.celdas.filter(m => m.parque).slice(0, 3).map(m => ({ x: (m.x0 + m.x1) / 2, z: (m.z0 + m.z1) / 2, radio: Math.min(12, (m.x1 - m.x0) / 2) })));
  // --- los trozos: qué hay en cada uno (para montar la pantalla por partes)
  const TR = M.trozo, NTX = Math.ceil(ANCHO / TR), NTZ = Math.ceil(LARGO / TR);
  const trozos = [];
  for (let i = 0; i < NTX; i++) for (let j = 0; j < NTZ; j++) {
    const x0 = i * TR, z0 = j * TR, x1 = x0 + TR, z1 = z0 + TR, dentro = (x, z, m = 0) => x >= x0 - m && x < x1 + m && z >= z0 - m && z < z1 + m;
    const t = { i, j, x0, z0, x1, z1, celdas: celdas.filter(m => m.x1 > x0 && m.x0 < x1 && m.z1 > z0 && m.z0 < z1), edificios: edificios.filter(e => dentro(e.x, e.z)), aristas: [], campo: campo.filter(o => dentro(o.x, o.z)), puentes: puentes.filter(p => dentro(p.x, p.z)), quitamiedos: quitamiedos.filter(q => dentro(q.ax, q.az)), rampas: rampas.filter(r => dentro(r.x, r.z)), escondites: escondites.filter(e => dentro(e.x, e.z)), miradores: miradores.filter(m => dentro(m.x, m.z)), rio: rio.filter(p => dentro(p.x, p.z, 80)) };
    for (const e of aristas) { const a = nodos[e.a], b = nodos[e.b]; if (Math.max(a.x, b.x) + e.alcance > x0 && Math.min(a.x, b.x) - e.alcance < x1 && Math.max(a.z, b.z) + e.alcance > z0 && Math.min(a.z, b.z) - e.alcance < z1) t.aristas.push(e); }
    trozos.push(t);
  }
  const trozoEn = (x, z) => trozos[clamp(Math.floor(x / TR), 0, NTX - 1) * NTZ + clamp(Math.floor(z / TR), 0, NTZ - 1)];
  const salida = () => FUENTE.salida(mundo);
  const mundo = { mapa: FUENTE.nombre, estaciones: FUENTE.estaciones || [], salida, tierra: TE.tierra, ancho: ANCHO, largo: LARGO, ciudades, celdas, edificios, nodos, aristas, aristaDe, rio, enlaces, monte, miradores, puentes, paredes, quitamiedos, campo, rampas, escondites, trozos, trozoEn, NTX, NTZ,
    altura, alturaArista, alturaTramo: perfil.alturaEn, alturaCruce: perfil.enPlano, alturaSuelo, natural, suelo, fondo, enTrinchera, manzanaEn, carreteraEn, distCarretera, enRio, cerca, libre, nodosEn, nodoCercano, camino, sePuede, carril, puntoAcera, zona, BARRIOS: MANZANAS.BARRIOS, cauce: (x, z) => CARRETERAS.cauce(rio, x, z) };
  return mundo;
})();

;
// Fans Of Taxi · REJILLA: el suelo de un trozo del mundo (256 m) como una rejilla de alturas, con el hueco de las trincheras.
// La usan la pantalla (trozos.js, para dibujarlo) y la física (fisica/formas.js, para pisarlo): las dos ven el mismo suelo, y se
// calcula una sola vez por trozo. Dominio puro: sin DOM ni three.
'use strict';
const REJILLA = (() => {
  const M = TAXI.mundo;

  // { divisiones, lado (metros de cada celda), alto[k], hueco[k] } con k = ix + iz * (divisiones + 1)
  function deTrozo(t) {
    if (t.rejilla) return t.rejilla;
    // donde hay bocas de túnel la rejilla es más fina, para que el hueco que se quita encaje con las paredes de la trinchera
    const conTrinchera = t.aristas.some(e => e.tipo === 'rampa');
    const R = conTrinchera ? M.resSueloTrinchera : M.resSuelo, lado = (t.x1 - t.x0) / R, fila = R + 1;
    const alto = new Float32Array(fila * fila), hueco = new Uint8Array(fila * fila);
    for (let iz = 0; iz <= R; iz++) for (let ix = 0; ix <= R; ix++) {
      const x = t.x0 + ix * lado, z = t.z0 + iz * lado, k = ix + iz * fila;
      alto[k] = CIUDAD.alturaSuelo(x, z);
      if (conTrinchera && CIUDAD.enTrinchera(x, z)) hueco[k] = 1;
    }
    return (t.rejilla = { divisiones: R, lado, alto, hueco, conTrinchera });
  }

  // los triángulos del suelo (sobre la trinchera no hay: el fondo es la calzada y los lados, sus muros). Cada celda se parte por la
  // diagonal que va de su esquina (ix, iz + 1) a la (ix + 1, iz), como PlaneGeometry de three.js: así el dibujo y la física coinciden
  function triangulos(t, alCrear) {
    const r = deTrozo(t), fila = r.divisiones + 1;
    for (let iz = 0; iz < r.divisiones; iz++) for (let ix = 0; ix < r.divisiones; ix++) {
      const a = ix + iz * fila, b = a + fila, c = b + 1, d = a + 1;
      for (const [p, q, s] of [[a, b, d], [b, c, d]]) if (!r.hueco[p] && !r.hueco[q] && !r.hueco[s]) alCrear(p, q, s);
    }
  }

  return { deTrozo, triangulos };
})();

;
// Fans Of Taxi · CINTAS / triángulos: una lista de triángulos con color por vértice.
//
// Es lo que produce el dominio de las cintas: datos simples (números), sin three.js. El adaptador de pantalla (trozos.js) los
// convierte en mallas; una herramienta podría exportarlos a .glb tal cual.
'use strict';
const CINTAS = {};

CINTAS.ListaTriangulos = class {
  constructor() {
    this.posiciones = [];   // x, y, z de cada vértice, de tres en tres vértices
    this.colores = [];      // r, g, b (0..1) de cada vértice
  }

  get vacia() { return this.posiciones.length === 0; }

  // un triángulo p-q-r de un color (0xRRGGBB)
  triangulo(p, q, r, color) {
    this.posiciones.push(...p, ...q, ...r);
    const rojo = ((color >> 16) & 255) / 255, verde = ((color >> 8) & 255) / 255, azul = (color & 255) / 255;
    for (let i = 0; i < 3; i++) this.colores.push(rojo, verde, azul);
  }

  // un cuadrilátero p-q-r-s (en orden alrededor) como dos triángulos
  cuadrilatero(p, q, r, s, color) {
    this.triangulo(p, q, r, color);
    this.triangulo(p, r, s, color);
  }
};

;
// Fans Of Taxi · CINTAS / estilo: colores y medidas de lo que se construye (un solo sitio para retocarlos).
'use strict';
CINTAS.estilo = {
  colores: {
    asfalto: 0x2a2438,
    bordillo: 0x6a6280,
    rayaAmarilla: 0xffcb3d,
    rayaBlanca: 0xfff6ea,
    muro: 0x5b5668,
    remate: 0x8a8399,      // lo de encima de los muros y la franja de suelo de fuera
    tunel: 0x4a3f66,
    mirador: 0x9a93a8,
  },
  medidas: {
    sobreSuelo: 0.03,       // la calzada, un poco por encima de lo que pisa el coche
    rayaSobreSuelo: 0.06,
    bordillo: 0.4,          // lo que baja el borde de la calzada
    techoTunel: 8,
    bajoTunel: 1.5,         // las paredes del túnel empiezan por debajo de la calzada
    grosorMuro: 0.8,
    alturaPretil: 1,        // el muro de la trinchera sobresale del terreno
    franjaFuera: 4,
    pretilViaducto: 1.1,    // lo que sube el pretil de una rampa elevada o de una azotea sobre la calzada         // suelo que tapa el borde recortado del terreno junto a la trinchera
    anchoRayaAmarilla: 0.24, largoRaya: 3, cadaRaya: 6,
    anchoRayaBlanca: 0.3,
  },
};

;
// Fans Of Taxi · CINTAS / geometría: cómo se corta y por dónde pasa cada tramo de carretera.
//
// Un tramo (arista del grafo) se recorre en «secciones»: cortes transversales cada 6 m como mucho, con la altura que pisa el coche.
// En sus extremos hay dos casos:
//   · Inglete: si en ese nudo solo sigue otro tramo y gira poco, los dos comparten la sección del nudo, inclinada por la bisectriz.
//     Así una curva hecha de tramos rectos no deja rendijas ni solapes.
//   · Corte: en un cruce (o un giro cerrado) el tramo se para en el borde de los demás; el hueco lo cubre el polígono del cruce.
'use strict';
CINTAS.geometria = (() => {
  const nodos = CIUDAD.nodos;
  const HOLGURA = 0.5;            // de la calzada al borde del cruce (y a las paredes)
  const GIRO_MAXIMO_INGLETE = PERFIL.GIRO_ESQUINA;  // radianes: con más giro se corta y hace falta cruce (el perfil le da plano)
  const SEPARACION = 6;           // metros como mucho entre secciones

  // --- vecindad en el grafo
  const tramoEntre = new Map();
  for (const e of CIUDAD.aristas) { tramoEntre.set(e.a + ',' + e.b, e); tramoEntre.set(e.b + ',' + e.a, e); }

  const tramosDe = nodo => nodo.vecinos.map(v => tramoEntre.get(nodo.id + ',' + v)).filter(Boolean);
  const otroExtremo = (tramo, nodo) => nodos[tramo.a === nodo.id ? tramo.b : tramo.a];
  const esSubterraneo = tramo => tramo.tipo === 'tunel' || tramo.tipo === 'rampa';

  // dirección (unitaria, en el plano) con la que el tramo sale del nudo
  function direccionDesde(nodo, tramo) {
    const o = otroExtremo(tramo, nodo), dx = o.x - nodo.x, dz = o.z - nodo.z, largo = Math.hypot(dx, dz) || 1;
    return [dx / largo, dz / largo];
  }

  // cuánto gira la carretera al pasar por el nudo de un tramo al otro (0 = sigue recta)
  function giro(nodo, tramo, otro) {
    const [ax, az] = direccionDesde(nodo, tramo), [bx, bz] = direccionDesde(nodo, otro);
    return Math.PI - Math.acos(clamp(ax * bx + az * bz, -1, 1));
  }

  // --- cortes: metros que se quita el tramo en el nudo (0 = inglete)
  function corteEn(nodo, tramo) {
    const tramos = tramosDe(nodo);
    if (tramos.length < 2) return 0;
    if (tramos.length === 2) {
      const otro = tramos[0] === tramo ? tramos[1] : tramos[0];
      if (giro(nodo, tramo, otro) < GIRO_MAXIMO_INGLETE) return 0;
    }
    let corte = 0;
    for (const otro of tramos) if (otro !== tramo) corte = Math.max(corte, corteJuntoA(nodo, tramo, otro));
    return Math.min(corte, tramo.largo * 0.45);
  }
  // lo que hay que cortar para que el borde del tramo no pise el del otro: en ángulo recto, medio ancho del otro; en ángulo agudo
  // (un cruce en A, una Y) mucho más, hasta donde los bordes se separan
  function corteJuntoA(nodo, tramo, otro) {
    const [ax, az] = direccionDesde(nodo, tramo), [bx, bz] = direccionDesde(nodo, otro);
    const coseno = clamp(ax * bx + az * bz, -1, 1), seno = Math.sqrt(1 - coseno * coseno);
    const recto = otro.ancho / 2 + HOLGURA;
    if (coseno <= 0 || seno < 0.05) return recto;
    return (otro.ancho / 2 + tramo.ancho / 2 * coseno) / seno + HOLGURA;
  }

  const cortes = new Map();   // tramo → [corte en a, corte en b]
  for (const e of CIUDAD.aristas) cortes.set(e, [corteEn(nodos[e.a], e), corteEn(nodos[e.b], e)]);

  const corteDe = (tramo, nodo) => cortes.get(tramo)[tramo.a === nodo.id ? 0 : 1];
  const esCruce = nodo => tramosDe(nodo).some(tramo => corteDe(tramo, nodo) > 0);

  // --- el vector lateral de un tramo en uno de sus extremos (hacia la izquierda de a→b). En un inglete sigue la bisectriz y se
  // alarga para que el borde de la calzada conserve su anchura (1 / coseno del medio giro, con tope)
  function lateralEn(tramo, nodo, ux, uz) {
    const recto = [-uz, ux], tramos = tramosDe(nodo);
    if (tramos.length !== 2 || corteDe(tramo, nodo) > 0) return recto;
    const otro = tramos[0] === tramo ? tramos[1] : tramos[0];
    const [ox, oz] = direccionDesde(nodo, otro);
    const sigue = nodo.id === tramo.b ? [ox, oz] : [-ox, -oz];   // la marcha a→b continúa (o venía) por el otro tramo
    let tx = ux + sigue[0], tz = uz + sigue[1];
    const largo = Math.hypot(tx, tz) || 1; tx /= largo; tz /= largo;
    const coseno = Math.max(0.35, tx * ux + tz * uz);
    return [-tz / coseno, tx / coseno];
  }

  // --- las secciones de un tramo, de a a b. Cada una: x, z, y (calzada, la del coche), yCarcasa (la de paredes y techo: en un
  // corte vale la del nudo, para encajar con la sala del cruce), lateral [lx, lz], s (metros desde a) y la dirección ux, uz
  function secciones(tramo) {
    const a = nodos[tramo.a], b = nodos[tramo.b], largo = tramo.largo;
    const ux = (b.x - a.x) / largo, uz = (b.z - a.z) / largo, [corteA, corteB] = cortes.get(tramo);
    if (corteA + corteB >= largo - 0.5) return [];
    const pasos = Math.max(1, Math.ceil((largo - corteA - corteB) / SEPARACION));
    const lateralA = lateralEn(tramo, a, ux, uz), lateralB = lateralEn(tramo, b, ux, uz), recto = [-uz, ux];
    const lista = [];
    for (let i = 0; i <= pasos; i++) {
      const s = lerp(corteA, largo - corteB, i / pasos);
      lista.push({
        x: a.x + ux * s, z: a.z + uz * s,
        y: CIUDAD.alturaArista(tramo, s / largo),
        yCarcasa: CIUDAD.alturaArista(tramo, i / pasos),
        lateral: i === 0 ? lateralA : i === pasos ? lateralB : recto,
        s, ux, uz,
      });
    }
    return lista;
  }

  // un punto desplazado `d` metros hacia la izquierda de la sección (negativo: derecha), a la altura y
  const aLado = (seccion, d, y) => [seccion.x + seccion.lateral[0] * d, y, seccion.z + seccion.lateral[1] * d];
  // lo mismo, pero sobre la calzada del tramo (que junto a un cruce puede ir inclinada de lado), más `encima` metros
  function sobreCalzada(tramo, seccion, d, encima) {
    const x = seccion.x + seccion.lateral[0] * d, z = seccion.z + seccion.lateral[1] * d;
    return [x, CIUDAD.alturaTramo(tramo, x, z) + encima, z];
  }

  return { HOLGURA, tramosDe, otroExtremo, esSubterraneo, direccionDesde, corteDe, esCruce, secciones, aLado, sobreCalzada };
})();

;
// Fans Of Taxi · CINTAS / tramo: todo lo que lleva un tramo de carretera, sección a sección.
//   · Calzada: la cinta de asfalto. En superficie, un bordillo que baja a cada lado (tapa el borde con el terreno).
//   · Rayas: discontinua amarilla en las calles anchas, continua blanca en las avenidas.
//   · Rampa (trinchera): a cada lado un muro en U (cara de dentro, remate y cara de fuera) que asoma un poco sobre el terreno, y
//     por fuera una franja de suelo que tapa el borde del terreno (que se recorta sobre la trinchera).
//   · Túnel: paredes y techo, a la altura de la carcasa (encaja con la sala de los cruces).
//   · Viaducto (rampa elevada, azotea): un pretil a cada lado y, salvo sobre un edificio, una falda que baja hasta el terreno. Donde
//     el viaducto se acaba, o sigue por un tramo más estrecho, un pretil de través cierra lo que queda al aire.
'use strict';
CINTAS.tramo = (() => {
  const { colores: C, medidas: M } = CINTAS.estilo;
  const G = CINTAS.geometria;
  const natural = (seccion, d) => CIUDAD.natural(seccion.x + seccion.lateral[0] * d, seccion.z + seccion.lateral[1] * d);

  // La calzada entre dos secciones es un cuadrilátero de lado a lado. Si es plano basta con dos triángulos; pero donde la calzada se
  // tuerce (pasa del plano inclinado de un cruce o una horquilla a su propia cuesta) dos triángulos grandes dejarían un pliegue en la
  // diagonal, y con una calle ancha eso son escalones de palmo: ahí se parte en casillas de CASILLA metros que siguen la altura real.
  const ALABEO_MAX = 0.02;   // metros que puede separarse un triángulo de la calzada de verdad
  const CASILLA = 2;
  const entre = (a, b, t) => ({ x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), lateral: [lerp(a.lateral[0], b.lateral[0], t), lerp(a.lateral[1], b.lateral[1], t)] });
  function alabeo(tramo, a, b, mitad) {
    const y = (s, d) => G.sobreCalzada(tramo, s, d, 0)[1];
    const [aa, ab, ba, bb] = [y(a, -mitad), y(a, mitad), y(b, -mitad), y(b, mitad)];
    const centro = y(entre(a, b, 0.5), 0);
    return Math.max(Math.abs(aa + bb - ab - ba) / 2, Math.abs(centro - (aa + ab + ba + bb) / 4));
  }
  function calzada(tramo, a, b, mitad, lista, conBordillo) {
    const punto = (s, d, encima) => G.sobreCalzada(tramo, s, d, encima);
    const plano = alabeo(tramo, a, b, mitad) <= ALABEO_MAX;
    const largo = Math.hypot(b.x - a.x, b.z - a.z), filas = plano ? 1 : Math.ceil(largo / CASILLA), tiras = plano ? 1 : Math.ceil(2 * mitad / CASILLA);
    for (let i = 0; i < filas; i++) {
      const s0 = filas === 1 ? a : entre(a, b, i / filas), s1 = filas === 1 ? b : entre(a, b, (i + 1) / filas);
      for (let k = 0; k < tiras; k++) {
        const d0 = lerp(-mitad, mitad, k / tiras), d1 = lerp(-mitad, mitad, (k + 1) / tiras);
        lista.cuadrilatero(punto(s0, d0, M.sobreSuelo), punto(s1, d0, M.sobreSuelo), punto(s1, d1, M.sobreSuelo), punto(s0, d1, M.sobreSuelo), C.asfalto);
      }
    }
    if (!conBordillo) return;
    for (const lado of [-1, 1]) {
      const d = lado * mitad;
      lista.cuadrilatero(punto(a, d, M.sobreSuelo), punto(a, d, -M.bordillo), punto(b, d, -M.bordillo), punto(b, d, M.sobreSuelo), C.bordillo);
    }
  }

  function murosTrinchera(a, b, mitad, lista) {
    for (const lado of [-1, 1]) {
      const dentro = lado * (mitad + G.HOLGURA), fuera = lado * (mitad + G.HOLGURA + M.grosorMuro);
      const franja = lado * (mitad + G.HOLGURA + M.grosorMuro + M.franjaFuera);
      const remate = s => Math.max(s.y + M.alturaPretil, natural(s, fuera) + M.alturaPretil);
      const [ra, rb] = [remate(a), remate(b)];
      const [na, nb] = [natural(a, fuera), natural(b, fuera)];
      const [fa, fb] = [natural(a, franja), natural(b, franja)];
      lista.cuadrilatero(G.aLado(a, dentro, a.y - 1), G.aLado(b, dentro, b.y - 1), G.aLado(b, dentro, rb), G.aLado(a, dentro, ra), C.muro);
      lista.cuadrilatero(G.aLado(a, dentro, ra), G.aLado(b, dentro, rb), G.aLado(b, fuera, rb), G.aLado(a, fuera, ra), C.remate);
      lista.cuadrilatero(G.aLado(a, fuera, ra), G.aLado(b, fuera, rb), G.aLado(b, fuera, nb - 1), G.aLado(a, fuera, na - 1), C.muro);
      lista.cuadrilatero(G.aLado(a, fuera, na + 0.05), G.aLado(b, fuera, nb + 0.05), G.aLado(b, franja, fb + 0.05), G.aLado(a, franja, fa + 0.05), C.remate);
    }
  }

  function carcasaTunel(a, b, mitad, lista) {
    const d = mitad + G.HOLGURA, techoA = a.yCarcasa + M.techoTunel, techoB = b.yCarcasa + M.techoTunel;
    for (const lado of [-1, 1]) {
      const p = lado * d;
      lista.cuadrilatero(G.aLado(a, p, a.yCarcasa - M.bajoTunel), G.aLado(b, p, b.yCarcasa - M.bajoTunel), G.aLado(b, p, techoB), G.aLado(a, p, techoA), C.tunel);
    }
    lista.cuadrilatero(G.aLado(a, -d, techoA), G.aLado(b, -d, techoB), G.aLado(b, d, techoB), G.aLado(a, d, techoA), C.tunel);
  }

  // los dos lados de un viaducto: el pretil y su falda hasta el terreno (si va sobre un edificio, la fachada ya hace de falda)
  function ladosViaducto(tramo, a, b, mitad, lista) {
    const d = mitad + G.HOLGURA / 2, arriba = M.pretilViaducto;
    for (const lado of [-1, 1]) {
      const pa = lado * d, abajoA = tramo.azotea ? a.y - 0.5 : natural(a, pa) - 1, abajoB = tramo.azotea ? b.y - 0.5 : natural(b, pa) - 1;
      lista.cuadrilatero(G.aLado(a, pa, abajoA), G.aLado(b, pa, abajoB), G.aLado(b, pa, b.y + arriba), G.aLado(a, pa, a.y + arriba), C.muro);
    }
  }
  // el pretil de través en un extremo del viaducto: entero si es un final, a los lados si sigue un tramo más estrecho
  function remates(tramo, secciones, lista, dentro) {
    const mitad = tramo.ancho / 2 + G.HOLGURA / 2;
    for (const [seccion, nodo] of [[secciones[0], CIUDAD.nodos[tramo.a]], [secciones[secciones.length - 1], CIUDAD.nodos[tramo.b]]]) {
      if (G.corteDe(tramo, nodo) > 0 || !dentro(seccion.x, seccion.z)) continue;   // en un cruce lo cierra el cruce
      const otros = G.tramosDe(nodo).filter(o => o !== tramo), hueco = otros.length ? Math.max(...otros.map(o => o.ancho / 2 + G.HOLGURA / 2)) : 0;
      if (hueco >= mitad) continue;
      const pared = (d0, d1) => lista.cuadrilatero(G.aLado(seccion, d0, seccion.y - 0.5), G.aLado(seccion, d1, seccion.y - 0.5), G.aLado(seccion, d1, seccion.y + M.pretilViaducto), G.aLado(seccion, d0, seccion.y + M.pretilViaducto), C.muro);
      if (hueco === 0) pared(-mitad, mitad);
      else { pared(-mitad, -hueco); pared(hueco, mitad); }
    }
  }

  function rayas(tramo, secciones, lista, dentro) {
    if (tramo.tipo === 'mirador') return;
    const a = CIUDAD.nodos[tramo.a];
    const { ux, uz } = secciones[0], desde = secciones[0].s, hasta = secciones[secciones.length - 1].s;
    const punto = (s, d) => {
      const x = a.x + ux * s - uz * d, z = a.z + uz * s + ux * d;
      return [x, CIUDAD.alturaTramo(tramo, x, z) + M.rayaSobreSuelo, z];
    };
    const banda = (s0, s1, ancho, color) => dentro(a.x + ux * (s0 + s1) / 2, a.z + uz * (s0 + s1) / 2) && lista.cuadrilatero(punto(s0, -ancho / 2), punto(s1, -ancho / 2), punto(s1, ancho / 2), punto(s0, ancho / 2), color);
    if (tramo.tipo === 'avenida') { for (let i = 0; i + 1 < secciones.length; i++) banda(secciones[i].s, secciones[i + 1].s, M.anchoRayaBlanca, C.rayaBlanca); return; }
    if (tramo.ancho < 11) return;
    for (let s = desde + M.largoRaya / 2; s + M.largoRaya < hasta; s += M.cadaRaya) banda(s, s + M.largoRaya, M.anchoRayaAmarilla, C.rayaAmarilla);
  }

  // construye el tramo en las listas { calzada, muros, tunel }. Solo lo que cae dentro(x, z) (por defecto, todo): un tramo largo
  // cruza varios trozos y cada trozo pone el pedazo que le cae encima. Si lo pusiera entero el trozo de su primer nudo, lejos de
  // ese nudo la física (que solo monta los trozos cercanos al coche) se quedaría sin calzada y el coche pisaría el terreno.
  function construir(tramo, listas, dentro = () => true) {
    const secciones = G.secciones(tramo);
    if (secciones.length < 2) return;
    const mitad = tramo.ancho / 2, enSuperficie = !G.esSubterraneo(tramo);
    for (let i = 0; i < secciones.length - 1; i++) {
      const a = secciones[i], b = secciones[i + 1];
      if (!dentro((a.x + b.x) / 2, (a.z + b.z) / 2)) continue;
      calzada(tramo, a, b, mitad, listas.calzada, enSuperficie);
      if (tramo.tipo === 'rampa') murosTrinchera(a, b, mitad, listas.muros);
      if (tramo.tipo === 'tunel') carcasaTunel(a, b, mitad, listas.tunel);
      if (tramo.tipo === 'viaducto') ladosViaducto(tramo, a, b, mitad, listas.muros);
    }
    if (tramo.tipo === 'viaducto') remates(tramo, secciones, listas.muros, dentro);
    rayas(tramo, secciones, listas.calzada, dentro);
  }

  return { construir };
})();

;
// Fans Of Taxi · CINTAS / cruce: el polígono que une los tramos cortados en un nudo.
//
// Alrededor del nudo, en orden de ángulo, cada tramo aporta su «boca» (sus dos esquinas donde se cortó) y, entre un tramo y el
// siguiente, la esquina donde se cruzan sus bordes. Ese polígono se rellena en abanico desde el nudo. En superficie lleva bordillo
// por los lados que no son boca; en un cruce de túneles es además una sala: paredes en esos lados y techo con la misma forma.
'use strict';
CINTAS.cruce = (() => {
  const { colores: C, medidas: M } = CINTAS.estilo;
  const G = CINTAS.geometria;
  const DISTANCIA_MAXIMA_ESQUINA = 40;

  // las bocas de los tramos del nudo, en orden de ángulo: { tramo, dx, dz, derecha, izquierda } (izquierda mirando hacia fuera)
  function bocas(nodo) {
    return G.tramosDe(nodo)
      .map(tramo => {
        const [dx, dz] = G.direccionDesde(nodo, tramo), corte = G.corteDe(tramo, nodo), mitad = tramo.ancho / 2;
        const cx = nodo.x + dx * corte, cz = nodo.z + dz * corte;
        const enCalzada = (x, z) => [x, CIUDAD.alturaTramo(tramo, x, z), z];
        return { tramo, dx, dz, angulo: Math.atan2(dz, dx), derecha: enCalzada(cx + dz * mitad, cz - dx * mitad), izquierda: enCalzada(cx - dz * mitad, cz + dx * mitad) };
      })
      .sort((p, q) => p.angulo - q.angulo);
  }

  // dónde se cruzan el borde izquierdo de la boca p y el derecho de la siguiente q (null si van casi paralelos o muy lejos)
  function esquina(nodo, p, q) {
    const denominador = p.dx * q.dz - p.dz * q.dx;
    if (Math.abs(denominador) < 0.15) return null;
    const qx = q.derecha[0] - p.izquierda[0], qz = q.derecha[2] - p.izquierda[2], t = (qx * q.dz - qz * q.dx) / denominador;
    const x = p.izquierda[0] + p.dx * t, z = p.izquierda[2] + p.dz * t;
    return Math.hypot(x - nodo.x, z - nodo.z) < DISTANCIA_MAXIMA_ESQUINA ? [x, CIUDAD.alturaCruce(nodo, x, z), z] : null;
  }

  // el contorno del cruce: [{ punto, esBoca }], donde esBoca marca que del punto al siguiente se entra en un tramo
  function contorno(nodo) {
    const lista = bocas(nodo), puntos = [];
    lista.forEach((p, i) => {
      puntos.push({ punto: p.derecha, esBoca: true }, { punto: p.izquierda, esBoca: false });
      const q = lista[(i + 1) % lista.length];
      const e = lista.length > 1 ? esquina(nodo, p, q) : null;
      if (e) puntos.push({ punto: e, esBoca: false });
    });
    return puntos;
  }

  const subir = (p, dy) => [p[0], p[1] + dy, p[2]];
  const aAltura = (p, y) => [p[0], y, p[2]];

  function construir(nodo, listas) {
    const puntos = contorno(nodo);
    if (puntos.length < 3) return;
    const tramos = G.tramosDe(nodo), enSuperficie = tramos.every(t => !G.esSubterraneo(t)), esTunel = tramos.some(t => t.tipo === 'tunel');
    const centro = [nodo.x, nodo.y + M.sobreSuelo, nodo.z], techo = nodo.y + M.techoTunel;
    puntos.forEach((p, i) => {
      const q = puntos[(i + 1) % puntos.length];
      listas.calzada.triangulo(centro, subir(q.punto, M.sobreSuelo), subir(p.punto, M.sobreSuelo), C.asfalto);
      if (esTunel) listas.tunel.triangulo([nodo.x, techo, nodo.z], aAltura(p.punto, techo), aAltura(q.punto, techo), C.tunel);
      if (p.esBoca) return;
      if (enSuperficie) listas.calzada.cuadrilatero(subir(p.punto, M.sobreSuelo), subir(p.punto, -M.bordillo), subir(q.punto, -M.bordillo), subir(q.punto, M.sobreSuelo), C.bordillo);
      if (esTunel) listas.tunel.cuadrilatero(aAltura(p.punto, nodo.y - M.bajoTunel), aAltura(q.punto, nodo.y - M.bajoTunel), aAltura(q.punto, techo), aAltura(p.punto, techo), C.tunel);
    });
  }

  // la explanada redonda de un mirador
  function explanada(nodo, radio, lista) {
    const y = nodo.y + M.sobreSuelo + 0.01, centro = [nodo.x, y, nodo.z], lados = 16;
    for (let i = 0; i < lados; i++) {
      const a0 = (i / lados) * Math.PI * 2, a1 = ((i + 1) / lados) * Math.PI * 2;
      lista.triangulo(centro, [nodo.x + Math.cos(a1) * radio, y, nodo.z + Math.sin(a1) * radio], [nodo.x + Math.cos(a0) * radio, y, nodo.z + Math.sin(a0) * radio], C.mirador);
    }
  }

  return { construir, explanada };
})();

;
// Fans Of Taxi · CINTAS / rampa de salto: una cuña naranja sobre la calzada, que sube en el sentido de la marcha del carril.
//
// La cuña acaba donde el coche salta (COCHE.enRampa mira la misma parte, de 0 a `TAXI.coche.rampaSube` del largo), y su cara de
// atrás es vertical: así se ve desde lejos por dónde se entra. Se construye en coordenadas del mundo, como las cintas.
'use strict';
CINTAS.rampaSalto = (() => {
  const NARANJA = 0xff7a1a, LADO = 0xc85a10, ALTO = 0.7;

  // un punto de la rampa: `a` metros a lo largo (desde su inicio) y `l` a lo ancho (positivo a la derecha), a `y` de altura
  function punto(rampa, a, l, y) {
    const s = Math.sin(rampa.ang), c = Math.cos(rampa.ang);
    return [rampa.x + s * a + c * l, y, rampa.z + c * a - s * l];
  }

  function construir(rampa, lista) {
    const largo = rampa.largo * TAXI.coche.rampaSube, mitad = rampa.ancho / 2;
    const suelo = (a, l) => { const p = punto(rampa, a, l, 0); return CIUDAD.alturaSuelo(p[0], p[2]) + CINTAS.estilo.medidas.rayaSobreSuelo; };
    const base = (a, l) => punto(rampa, a, l, suelo(a, l));
    const alto = l => punto(rampa, largo, l, suelo(largo, l) + ALTO);
    // la cara por la que se sube, los dos lados (triángulos) y la cara de atrás
    lista.cuadrilatero(base(0, -mitad), base(0, mitad), alto(mitad), alto(-mitad), NARANJA);
    lista.triangulo(base(0, mitad), base(largo, mitad), alto(mitad), LADO);
    lista.triangulo(base(0, -mitad), alto(-mitad), base(largo, -mitad), LADO);
    lista.cuadrilatero(base(largo, -mitad), alto(-mitad), alto(mitad), base(largo, mitad), LADO);
  }

  return { construir };
})();

;
// Fans Of Taxi · CINTAS / trozo: todas las carreteras de un trozo del mundo (256 m), listas para dibujar.
// Cada trozo pone el pedazo de cada tramo que le cae encima (sección a sección, por su punto medio), y cada cruce lo pone el trozo de
// su nudo: así nada sale dos veces ni se pierde, y la física de un trozo tiene toda la calzada que lo cruza.
'use strict';
CINTAS.trozo = (() => {
  const G = CINTAS.geometria;

  function construir(trozo) {
    const listas = { calzada: new CINTAS.ListaTriangulos(), muros: new CINTAS.ListaTriangulos(), tunel: new CINTAS.ListaTriangulos() };
    const encima = (x, z) => x >= trozo.x0 && x < trozo.x1 && z >= trozo.z0 && z < trozo.z1;
    const dentro = n => encima(n.x, n.z);
    const cruces = new Set();
    for (const tramo of trozo.aristas) {
      CINTAS.tramo.construir(tramo, listas, encima);
      if (tramo.tipo === 'mirador' && dentro(CIUDAD.nodos[tramo.b])) CINTAS.cruce.explanada(CIUDAD.nodos[tramo.b], tramo.ancho / 2, listas.calzada);
      for (const id of [tramo.a, tramo.b]) {
        const nodo = CIUDAD.nodos[id];
        if (cruces.has(id) || !dentro(nodo) || !G.esCruce(nodo)) continue;
        cruces.add(id);
        CINTAS.cruce.construir(nodo, listas);
      }
    }
    for (const rampa of trozo.rampas) CINTAS.rampaSalto.construir(rampa, listas.muros);
    return listas;
  }

  return { construir };
})();

;
// Fans Of Taxi · FÍSICA / formas: lo sólido de un trozo del mundo (256 m) como datos simples, para el motor de física.
//
// Es dominio: solo números, sin Rapier ni three.js (el adaptador js/adaptadores/fisica-rapier.js los convierte en colisionadores).
// Lo que se pisa son mallas de triángulos: el terreno (la misma rejilla que se dibuja, con el hueco de las trincheras) y las cintas
// de las carreteras (calzada, muros, túneles, rampas de salto). Lo demás son cajas (edificios, quitamiedos, pretiles, portales de
// los túneles) y cilindros (árboles y rocas). Así el coche choca con lo mismo que se ve.
'use strict';
const FORMAS = (() => {
  // el terreno del trozo: la misma rejilla que se dibuja (js/rejilla.js), sin los triángulos que caen en una trinchera
  function terreno(t) {
    const r = REJILLA.deTrozo(t), fila = r.divisiones + 1, posiciones = [];
    const punto = k => [t.x0 + (k % fila) * r.lado, r.alto[k], t.z0 + Math.floor(k / fila) * r.lado];
    REJILLA.triangulos(t, (a, b, c) => posiciones.push(...punto(a), ...punto(b), ...punto(c)));
    return posiciones;
  }

  // la altura del suelo en la esquina más baja de un edificio (igual que al dibujarlo)
  function basePlanta(e) {
    let y = Infinity;
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) y = Math.min(y, CIUDAD.alturaSuelo(e.x + sx * e.w, e.z + sz * e.d));
    return y;
  }
  // una caja: centro, medio lado en cada eje y giro alrededor del eje vertical (y opcionalmente inclinación a lo largo)
  const caja = (x, y, z, mx, my, mz, ang = 0, incl = 0) => ({ x, y, z, mx, my, mz, ang, incl });

  function cajas(t) {
    const lista = [];
    for (const e of [...t.celdas.flatMap(m => m.edificios), ...t.edificios]) {
      const y0 = basePlanta(e) - 1, y1 = CIUDAD.alturaSuelo(e.x, e.z) + e.h;
      lista.push(caja(e.x, (y0 + y1) / 2, e.z, e.w / 2, (y1 - y0) / 2, e.d / 2));
    }
    for (const q of t.quitamiedos) {
      const dx = q.bx - q.ax, dz = q.bz - q.az, L = Math.hypot(dx, dz); if (L < 1) continue;
      lista.push(caja((q.ax + q.bx) / 2, (q.ya + q.yb) / 2 + 0.55, (q.az + q.bz) / 2, 0.12, 0.55, L / 2, Math.atan2(dx, dz), Math.atan2(q.yb - q.ya, L)));
    }
    for (const p of t.puentes) {
      const s = Math.sin(p.ang), co = Math.cos(p.ang);
      lista.push(caja(p.x, p.y - 0.6, p.z, p.ancho / 2 + 0.5, 0.6, p.largo / 2, p.ang));
      for (const lado of [-1, 1]) lista.push(caja(p.x + co * lado * (p.ancho / 2 + 0.5), p.y + 0.6, p.z - s * lado * (p.ancho / 2 + 0.5), 0.3, 0.6, p.largo / 2, p.ang));
    }
    return lista;
  }

  function cilindros(t) {
    const lista = [];
    for (const m of t.celdas) for (const a of m.arboles) { const y = CIUDAD.alturaSuelo(a.x, a.z); lista.push({ x: a.x, y: y + a.alto / 2, z: a.z, radio: a.radio * 0.6, medio: a.alto / 2 + 1 }); }
    for (const o of t.campo) { const y = CIUDAD.alturaSuelo(o.x, o.z); lista.push({ x: o.x, y: y + o.alto / 2, z: o.z, radio: o.tipo === 'roca' ? o.radio * 0.9 : o.radio * 0.5, medio: o.alto / 2 + 1 }); }
    return lista;
  }

  // todo lo sólido del trozo: { mallas: [lista de x, y, z de tres en tres vértices], cajas, cilindros }
  function deTrozo(t) {
    const cintas = CINTAS.trozo.construir(t);
    const mallas = [terreno(t), cintas.calzada.posiciones, cintas.muros.posiciones, cintas.tunel.posiciones].filter(p => p.length);
    return { mallas, cajas: cajas(t), cilindros: cilindros(t) };
  }

  return { deTrozo };
})();

;
// Fans Of Taxi · COCHE: la física arcade de cualquier coche (el tuyo, los del tráfico, la policía): velocidad hacia delante, deslizamiento
// lateral, giro que depende de la velocidad, derrape, nitro, saltos en las rampas y choques contra los muros de la ciudad y los árboles.
// Las cuestas tiran (la gravedad por la pendiente), cada suelo frena distinto (hierba, tierra, nieve) y caer al agua te devuelve a la
// carretera. Paso fijo y sin azar: misma entrada, mismo resultado (fantasmas y repeticiones gratis). Sin DOM ni three.
'use strict';
const COCHE = (() => {
  const K = TAXI.coche;
  function nuevo(x, z, ang, extra = {}) {
    return { x, z, y: 0, vy: 0, ang, v: 0, vl: 0, derrapando: false, aire: false, nitro: 0, usandoNitro: false, giro: 0, golpe: 0, radio: K.radio, pendiente: 0, suelo: 'asfalto', ...extra };
  }
  const adelante = c => ({ x: Math.sin(c.ang), z: Math.cos(c.ang) });
  const derecha = c => ({ x: Math.cos(c.ang), z: -Math.sin(c.ang) });

  // entrada: { giro: -1..1, gas: 0..1, freno: 0..1, nitro: bool }. Devuelve los sucesos del paso (choque, derrape, salto) para el que llama.
  function paso(c, e, dt, mundo, lim = K) {
    const sucesos = [];
    const S = K.suelos[c.suelo] || K.suelos.asfalto;
    const vmax = ((c.usandoNitro ? lim.vmaxNitro : lim.vmax) || K.vmax) * S[0];
    // acelerar y frenar; sin gas, el motor retiene; cada suelo frena lo suyo; la cuesta tira hacia abajo
    c.usandoNitro = !!(e.nitro && c.nitro > 0 && c.v > 1);
    if (c.usandoNitro) { c.nitro = Math.max(0, c.nitro - K.nitroGasto * dt); c.v += K.nitroAcel * dt; }
    else if (c.v > K.vmax * K.nitroVelocidad.desde) c.nitro = Math.min(1, c.nitro + K.nitroVelocidad.carga * dt);   // ir rápido lo recarga poco a poco
    if (e.gas > 0) c.v += (lim.acel || K.acel) * e.gas * dt;
    else if (!c.aire && Math.abs(c.v) > 0.2) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), K.retencion * dt);
    if (e.freno > 0) {
      if (c.v > 0.5) c.v -= K.freno * e.freno * dt;
      else if (!e.gas) c.v = Math.max(-K.marchaAtras, c.v - K.acel * 0.6 * e.freno * dt);   // marcha atrás
    }
    c.v -= c.v * (K.rozamiento + S[1]) * dt;
    if (!c.aire) c.v -= K.gravedad * K.pendiente * Math.sin(Math.atan(c.pendiente)) * dt;
    if (c.v > vmax) c.v -= (c.v - vmax) * 2 * dt;
    // girar: poco parado, pleno a partir de giroVel; derrapando gira más y agarra menos
    const quiereDerrape = e.freno > 0 && Math.abs(e.giro) > 0.3 && c.v > K.derrapeMin;
    if (quiereDerrape && !c.derrapando) sucesos.push('derrape-empieza');
    c.derrapando = quiereDerrape || (c.derrapando && Math.abs(c.vl) > 4 && c.v > K.derrapeMin * 0.7);
    const factor = clamp(Math.abs(c.v) / K.giroVel, 0, 1) * Math.sign(c.v || 1) / (1 + K.giroRapido * Math.min(1, Math.abs(c.v) / K.vmax));
    const giroObjetivo = e.giro * K.giro * factor * (c.derrapando ? K.derrapeGiro : 1) * (c.aire ? 0.35 : 1);
    c.giro = lerp(c.giro, giroObjetivo, Math.min(1, 14 * dt));
    const angAntes = c.ang;
    c.ang += c.giro * dt; if (c.ang > Math.PI) c.ang -= 2 * Math.PI; else if (c.ang < -Math.PI) c.ang += 2 * Math.PI;
    // al girar, parte de la velocidad se queda «de lado»; el agarre se la come
    const cambio = c.ang - angAntes;
    c.vl += -cambio * c.v * (c.derrapando ? K.deslizaDerrape : K.desliza);
    const agarre = (c.aire ? 0.4 : c.derrapando ? K.agarreDerrape : K.agarre) * (S[2] === undefined ? 1 : S[2]);   // cada suelo agarra lo suyo
    c.vl -= c.vl * Math.min(1, agarre * dt);
    if (c.derrapando) { c.nitro = Math.min(1, c.nitro + K.nitroCarga.derrape * dt); c.derrapeT = (c.derrapeT || 0) + dt; } else c.derrapeT = 0;
    // moverse
    const f = adelante(c), d = derecha(c), xAntes = c.x, zAntes = c.z;
    c.x += (f.x * c.v + d.x * c.vl) * dt;
    c.z += (f.z * c.v + d.z * c.vl) * dt;
    // el suelo: su altura (las carreteras, los túneles si vas dentro), su pendiente a lo largo del coche y qué es
    let hSuelo = mundo && mundo.altura ? mundo.altura(c.x, c.z, c.y) : 0;
    if (mundo && mundo.altura && !c.aire && hSuelo - c.y > K.escalon) {   // el suelo sube de golpe (un talud, el lado de una trinchera): es un muro
      c.x = xAntes; c.z = zAntes; hSuelo = c.y; const antes = Math.abs(c.v); c.v *= -0.15; c.vl = 0;
      if (antes > K.choqueFuerte && (c.choqueT || 0) <= 0) { c.choqueT = 0.8; sucesos.push('choque'); } else sucesos.push('roce-muro');
    }
    if (mundo && mundo.altura && !c.aire) {
      const atrasH = mundo.altura(c.x - f.x * 2, c.z - f.z * 2, c.y), delanteH = mundo.altura(c.x + f.x * 2, c.z + f.z * 2, c.y);
      c.pendiente = (delanteH - atrasH) / 4;
      c.suelo = mundo.suelo ? mundo.suelo(c.x, c.z, c.y) : 'asfalto';
      if (c.suelo === 'agua') sucesos.push('agua');
    }
    // saltos: por rampa o porque el suelo cae de golpe bajo el coche
    if (c.aire) {
      c.vy -= K.gravedad * dt; c.y += c.vy * dt;
      if (c.y <= hSuelo) { c.y = hSuelo; c.vy = 0; c.aire = false; c.pendiente = 0; sucesos.push('aterriza'); }
    } else {
      let salta = false;
      if (mundo && mundo.rampas) for (const rp of mundo.rampas) if (enRampa(c, rp) && c.v > 8) { c.vy = c.v * K.salto; c.nitro = Math.min(1, c.nitro + K.nitroCarga.salto); sucesos.push('salta'); salta = true; break; }
      if (!salta && c.y - hSuelo > 0.9) { c.vy = Math.abs(c.v) > 10 ? Math.abs(c.v) * Math.max(0, c.pendiente) * 0.5 : 0; salta = true; }   // se acaba el suelo: vuela (o cae)
      if (salta) c.aire = true; else c.y = hSuelo;
    }
    // choques con los edificios, los árboles, las rocas y los pretiles (los que tienen altura, solo si estás a esa altura)
    if (mundo && mundo.cerca) {
      const antes = Math.hypot(c.v, c.vl);
      let choca = false;
      for (const o of mundo.cerca(c.x, c.z)) {
        if (o.y0 !== undefined && (c.y < o.y0 || c.y > o.y1)) continue;
        choca = (o.ax !== undefined ? resuelveTramo(c, o) : o.radio !== undefined ? resuelveCirculo(c, o.x, o.z, o.radio) : resuelveCaja(c, o)) || choca;
      }
      if (c.x < c.radio) { c.x = c.radio; c.vl = 0; choca = true; } if (c.z < c.radio) { c.z = c.radio; c.vl = 0; choca = true; }
      if (c.x > mundo.ancho - c.radio) { c.x = mundo.ancho - c.radio; c.vl = 0; choca = true; } if (c.z > mundo.largo - c.radio) { c.z = mundo.largo - c.radio; c.vl = 0; choca = true; }
      c.choqueT = Math.max(0, (c.choqueT || 0) - dt);   // un choque fuerte no se repite mientras sigas pegado al muro
      if (choca) { c.golpe = antes; if (antes > K.choqueFuerte && c.choqueT <= 0) { c.choqueT = 0.8; sucesos.push('choque'); } else sucesos.push('roce-muro'); } else c.golpe = 0;
    }
    if (c.derrapando && !quiereDerrape && Math.abs(c.vl) < 4) c.derrapando = false;
    return sucesos;
  }
  function enRampa(c, rp) {
    const dx = c.x - rp.x, dz = c.z - rp.z, s = Math.sin(rp.ang), co = Math.cos(rp.ang);
    const a = dx * s + dz * co, l = dx * co - dz * s;   // a lo largo y a lo ancho de la rampa
    const cuna = rp.largo * K.rampaSube;   // la cuña (cintas/rampa-salto.js): salta al pasar por su parte alta
    if (Math.abs(l) > rp.ancho / 2 || a < cuna * 0.6 || a > cuna) return false;
    const f = adelante(c); return f.x * s + f.z * co > 0.5;   // solo en el sentido de subida
  }
  // el coche es un círculo; contra una caja: se saca por el lado más corto y pierde velocidad
  function resuelveCaja(c, m) {
    const px = clamp(c.x, m.x0, m.x1), pz = clamp(c.z, m.z0, m.z1);
    let dx = c.x - px, dz = c.z - pz, d = Math.hypot(dx, dz);
    if (d >= c.radio) return false;
    if (d < 1e-6) {   // dentro: sacar por el borde más cercano
      const l = c.x - m.x0, r = m.x1 - c.x, t = c.z - m.z0, b = m.z1 - c.z, mn = Math.min(l, r, t, b);
      if (mn === l) { dx = -1; dz = 0; } else if (mn === r) { dx = 1; dz = 0; } else if (mn === t) { dx = 0; dz = -1; } else { dx = 0; dz = 1; }
      d = 0;
    } else { dx /= d; dz /= d; }
    return empuja(c, dx, dz, c.radio - d);
  }
  // contra un tramo (segmento con grosor): como un círculo en el punto más cercano del segmento
  function resuelveTramo(c, o) {
    const dx = o.bx - o.ax, dz = o.bz - o.az, L2 = dx * dx + dz * dz || 1, t = clamp(((c.x - o.ax) * dx + (c.z - o.az) * dz) / L2, 0, 1);
    return resuelveCirculo(c, o.ax + dx * t, o.az + dz * t, o.radio);
  }
  function resuelveCirculo(c, x, z, radio) {
    let dx = c.x - x, dz = c.z - z; const d = Math.hypot(dx, dz), min = c.radio + radio;
    if (d >= min || d < 1e-6) return false;
    return empuja(c, dx / d, dz / d, min - d);
  }
  // sacar un coche del agua: al cruce más cercano, parado
  function rescata(c, mundo) {
    const n = mundo.nodoCercano(c.x, c.z, undefined);
    c.x = n.x; c.z = n.z; c.y = n.y; c.v = 0; c.vl = 0; c.vy = 0; c.aire = false; c.suelo = 'asfalto';
    const v = n.vecinos.length ? mundo.nodos[n.vecinos[0]] : null; if (v) c.ang = Math.atan2(v.x - n.x, v.z - n.z);
  }
  // nx, nz: la normal del muro (hacia el coche). Se quita la velocidad que iba hacia dentro y se frena el resto
  function empuja(c, nx, nz, cuanto) {
    c.x += nx * cuanto; c.z += nz * cuanto;
    const f = adelante(c), d = derecha(c);
    const vx = f.x * c.v + d.x * c.vl, vz = f.z * c.v + d.z * c.vl;
    const hacia = vx * nx + vz * nz; if (hacia >= 0) return true;
    const rx = vx - hacia * nx * 1.3, rz = vz - hacia * nz * 1.3;   // rebote pequeño
    const resto = 1 - K.choqueFrena * Math.min(1, -hacia / 15);
    c.v = (rx * f.x + rz * f.z) * resto; c.vl = (rx * d.x + rz * d.z) * resto;
    return true;
  }
  // choque entre dos coches (círculos): se separan y se intercambia algo de velocidad. Devuelve la fuerza del golpe
  function chocan(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), min = a.radio + b.radio;
    if (d >= min || d < 1e-6 || Math.abs(a.y - b.y) > 2) return 0;
    const nx = dx / d, nz = dz / d, s = (min - d) / 2;
    const ma = a.masa || 1, mb = b.masa || 1, tot = ma + mb;
    a.x -= nx * s * 2 * mb / tot; a.z -= nz * s * 2 * mb / tot; b.x += nx * s * 2 * ma / tot; b.z += nz * s * 2 * ma / tot;
    const va = velocidad(a), vb = velocidad(b);
    const rel = (va.x - vb.x) * nx + (va.z - vb.z) * nz; if (rel <= 0) return 0;
    const j = rel * 0.8;
    ponVelocidad(a, va.x - j * nx * mb / tot, va.z - j * nz * mb / tot);
    ponVelocidad(b, vb.x + j * nx * ma / tot, vb.z + j * nz * ma / tot);
    return rel;
  }
  function velocidad(c) { const f = adelante(c), d = derecha(c); return { x: f.x * c.v + d.x * c.vl, z: f.z * c.v + d.z * c.vl }; }
  function ponVelocidad(c, vx, vz) { const f = adelante(c), d = derecha(c); c.v = vx * f.x + vz * f.z; c.vl = vx * d.x + vz * d.z; }
  const rapidez = c => Math.hypot(c.v, c.vl);
  return { nuevo, paso, chocan, rescata, enRampa, adelante, derecha, velocidad, ponVelocidad, rapidez };
})();

;
// Fans Of Taxi · TRÁFICO: los coches de la ciudad y el «conductor» que siguen también los rivales y la policía: va de cruce en cruce por
// su carril, frena si tiene algo delante y elige el siguiente cruce al azar o siguiendo una ruta. En doble sentido va siempre por la
// derecha; en un solo sentido (las rotondas) lleva carril propio, cualquiera de los dos, y se cambia al otro para adelantar. Aquí se cuentan también los «casi»
// (pasar rozando un coche sin tocarlo, que da propina) y los golpes con el tráfico. Sin DOM ni three.
'use strict';
const CONDUCTOR = (() => {
  // un conductor: su coche, el cruce del que viene y al que va, y una ruta opcional (lista de cruces)
  function nuevo(nodoDesde, nodoHasta, vel, extra = {}) {
    const a = CIUDAD.nodos[nodoDesde], b = CIUDAD.nodos[nodoHasta], of = CIUDAD.carril(a, b);
    const coche = COCHE.nuevo(a.x + of.ox, a.z + of.oz, Math.atan2(b.x - a.x, b.z - a.z), { radio: 1.5, masa: 1 });
    const c = { coche, desde: nodoDesde, hasta: nodoHasta, vel, ruta: null, ruta_i: 0, parado: 0, atasco: 0, lado: 1, cambio: 0, ...extra };
    c.ladoPropio = c.lado;
    c.objetivo = punto(nodoDesde, nodoHasta, c.lado); c.prox = elige(c, nodoDesde, nodoHasta, Math.random); return c;
  }
  const punto = (desde, hasta, lado = 1) => { const a = CIUDAD.nodos[desde], b = CIUDAD.nodos[hasta], of = CIUDAD.carril(a, b, lado); return { x: b.x + of.ox, z: b.z + of.oz }; };
  // el siguiente cruce: el de la ruta, o uno al azar que no sea volver (salvo en un callejón sin salida). Se decide también el de
  // después (`prox`) para frenar antes de las curvas
  function elige(c, desde, hasta, azar) {
    if (c.ruta) { const k = c.ruta.indexOf(hasta); return k >= 0 && k < c.ruta.length - 1 ? c.ruta[k + 1] : null; }
    const op = CIUDAD.nodos[hasta].vecinos.filter(v => v !== desde && CIUDAD.sePuede(hasta, v)); return op.length ? op[(azar() * op.length) | 0] : desde;
  }
  function siguiente(c, azar) {
    let prox;
    if (c.ruta && c.ruta_i < c.ruta.length - 1) prox = c.ruta[++c.ruta_i];
    else if (c.ruta) prox = c.prox !== undefined && c.prox !== null ? c.prox : c.hasta;
    else prox = c.prox !== undefined && c.prox !== null ? c.prox : elige(c, c.desde, c.hasta, azar);
    c.desde = c.hasta; c.hasta = prox; c.lado = ladoEn(c, azar); c.objetivo = punto(c.desde, c.hasta, c.lado); c.prox = elige(c, c.desde, c.hasta, azar);
  }
  // el carril al entrar en un tramo: en doble sentido, el suyo (la derecha; los rivales llevan su propio desplazamiento); en un solo
  // sentido, el tráfico elige uno de los dos
  const esUnico = (desde, hasta) => { const e = CIUDAD.aristaDe.get(desde + ',' + hasta); return !!e && !!e.unico; };
  const ladoEn = (c, azar) => (c.tipo === 'trafico' && esUnico(c.desde, c.hasta) ? (azar() < 0.5 ? 1 : -1) : c.ladoPropio);
  // el punto al que mira por su carril: unos metros por delante sobre la línea del carril (no derecho al final del tramo: viniendo de
  // un giro, ir en línea recta al final lo llevaría medio tramo por el carril contrario)
  function enCarril(c) {
    const a = CIUDAD.nodos[c.desde], b = CIUDAD.nodos[c.hasta], k = c.coche, L = Math.hypot(b.x - a.x, b.z - a.z);
    if (L < 1) return c.objetivo;
    const of = CIUDAD.carril(a, b, c.lado), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
    const s = (k.x - a.x - of.ox) * ux + (k.z - a.z - of.oz) * uz + Math.max(8, Math.abs(k.v) * 0.9);
    if (s >= L) return c.objetivo;
    return { x: a.x + of.ox + ux * Math.max(0, s), z: a.z + of.oz + uz * Math.max(0, s) };
  }
  // tras perderse (marcha atrás), volver a la ruta por el cruce más cercano
  function resincroniza(c, k) {
    const n = CIUDAD.nodoCercano(k.x, k.z, k.y);
    if (c.ruta) { let mejor = 0, mejorD = Infinity; for (let i = 0; i < c.ruta.length; i++) { const m = CIUDAD.nodos[c.ruta[i]]; const d = Math.hypot(m.x - k.x, m.z - k.z) + Math.abs(m.y - k.y) * 4; if (d < mejorD) { mejorD = d; mejor = i; } } c.ruta_i = mejor; c.desde = c.hasta = c.ruta[mejor]; }
    else c.desde = c.hasta = n.id;
    const m = CIUDAD.nodos[c.hasta]; c.objetivo = { x: m.x, z: m.z }; c.prox = elige(c, c.desde, c.hasta, () => 0); c.atasco = 0;
  }
  // hacia dónde mira el conductor: su objetivo, y si lo que sigue es una curva suave de tramos cortos (las eses de los túneles), al
  // acercarse mira cada vez más al siguiente. Sin esto el objetivo salta de lado a lado cada pocos metros y el coche culebrea.
  // En las curvas cerradas (horquillas, esquinas) no: ahí atajar lo llevaría contra el muro de dentro.
  const MIRA_ANTES = 9, GIRO_SUAVE = 0.6;
  function apunta(c, d) {
    if (d >= MIRA_ANTES || c.prox === undefined || c.prox === null || c.prox === c.desde) return enCarril(c);
    const a = CIUDAD.nodos[c.desde], h = CIUDAD.nodos[c.hasta], p = CIUDAD.nodos[c.prox];
    if (Math.hypot(p.x - h.x, p.z - h.z) > MIRA_ANTES * 2 || Math.abs(giro(a, h, p)) > GIRO_SUAVE) return c.objetivo;
    const luego = punto(c.hasta, c.prox, c.lado), t = 1 - d / MIRA_ANTES;
    return { x: lerp(c.objetivo.x, luego.x, t), z: lerp(c.objetivo.z, luego.z, t) };
  }
  // cuánto tuerce el camino a → h → p (radianes, de -π a π)
  function giro(a, h, p) {
    let g = Math.atan2(p.x - h.x, p.z - h.z) - Math.atan2(h.x - a.x, h.z - a.z);
    while (g > Math.PI) g -= 2 * Math.PI; while (g < -Math.PI) g += 2 * Math.PI;
    return g;
  }
  // un paso: apunta al objetivo, frena en las curvas y ante obstáculos; `obstaculos` son coches a esquivar (frena si están delante)
  function paso(c, dt, mundo, obstaculos, azar, limites) {
    const k = c.coche;
    if (c.parado > 0) { c.parado -= dt; COCHE.paso(k, { giro: 0, gas: 0, freno: 1 }, dt, mundo, limites); return; }
    const d = Math.hypot(c.objetivo.x - k.x, c.objetivo.z - k.z), mira = apunta(c, d), dx = mira.x - k.x, dz = mira.z - k.z;
    // encajado contra un muro (quieto y tocándolo): marcha atrás un momento girando al otro lado, y a por el cruce más cercano
    if (c.retro > 0) { c.retro -= dt; COCHE.paso(k, { giro: -c.retroGiro, gas: 0, freno: 1 }, dt, mundo, limites); if (c.retro <= 0) resincroniza(c, k); return; }
    if (Math.abs(k.v) < 1.5 && k.golpe > 0) { c.pared = (c.pared || 0) + dt; if (c.pared > 1) { c.pared = 0; c.retro = 1.3; c.retroGiro = Math.sign(Math.sin(Math.atan2(dx, dz) - k.ang) || 1); } } else c.pared = 0;
    if (d < 3.5) siguiente(c, azar);
    const quiere = Math.atan2(dx, dz); let dif = quiere - k.ang;
    while (dif > Math.PI) dif -= 2 * Math.PI; while (dif < -Math.PI) dif += 2 * Math.PI;
    const giro = clamp(dif * 2.2, -1, 1);
    // velocidad: menos en las curvas (y antes de llegar a una), y si hay algo delante
    let vObj = c.vel * (Math.abs(dif) > 0.9 ? 0.45 : Math.abs(dif) > 0.4 ? 0.7 : 1);
    if (c.prox !== undefined && c.prox !== null && d < 34) {
      const h = CIUDAD.nodos[c.hasta], p = CIUDAD.nodos[c.prox];
      let curva = Math.atan2(p.x - h.x, p.z - h.z) - Math.atan2(dx, dz); while (curva > Math.PI) curva -= 2 * Math.PI; while (curva < -Math.PI) curva += 2 * Math.PI;
      const vCurva = lerp(c.vel, 7, clamp((Math.abs(curva) - 0.3) / 1.2, 0, 1));
      if (vCurva < vObj) vObj = Math.max(vCurva, lerp(vCurva, c.vel, clamp((d - 8) / 26, 0, 1)));
    }
    const f = COCHE.adelante(k);
    // frena si tiene algo delante; si lleva un rato atascado (varios parados mirándose en un cruce), pasa de los demás un momento
    c.atasco = k.v < 1.5 ? c.atasco + dt : 0;
    if (c.atasco < 2.5) for (const o of obstaculos) {
      if (o === k) continue;
      const ox = o.x - k.x, oz = o.z - k.z, delante = ox * f.x + oz * f.z, lado = Math.abs(ox * f.z - oz * f.x);
      if (delante > 0 && delante < TAXI.trafico.frenaA && lado < 3.2) vObj = Math.min(vObj, Math.max(0, (delante - 5) / TAXI.trafico.frenaA) * c.vel);
    } else if (c.atasco > 4.5) c.atasco = 0;
    if (vObj < c.vel * 0.8) adelanta(c, k, f, obstaculos, dt); else c.cambio = Math.max(0, c.cambio - dt);
    const gas = k.v < vObj ? 1 : 0, freno = k.v > vObj + 2 ? 1 : 0;
    COCHE.paso(k, { giro, gas, freno }, dt, mundo, limites);
  }
  // en un solo sentido, si algo lo frena y el otro carril está libre, se cambia (y no vuelve a cambiar en un rato)
  function adelanta(c, k, f, obstaculos, dt) {
    c.cambio = Math.max(0, c.cambio - dt);
    if (c.cambio > 0 || c.tipo !== 'trafico' || !esUnico(c.desde, c.hasta)) return;
    const of = CIUDAD.carril(CIUDAD.nodos[c.desde], CIUDAD.nodos[c.hasta], 1), sep = Math.hypot(of.ox, of.oz), destino = -2 * c.lado * sep;
    for (const o of obstaculos) {
      if (o === k) continue;
      const ox = o.x - k.x, oz = o.z - k.z, delante = ox * f.x + oz * f.z, lado = -ox * f.z + oz * f.x;
      if (delante > -8 && delante < TAXI.trafico.frenaA && Math.abs(lado - destino) < 2.5) return;
    }
    c.lado = -c.lado; c.objetivo = punto(c.desde, c.hasta, c.lado); c.cambio = 3;
  }
  return { nuevo, paso, siguiente, punto, resincroniza };
})();

const TRAFICO = (() => {
  const T = TAXI.trafico;
  let coches = [];
  let azar = mulberry32(99);
  const COLORES = [0xff7a1a, 0x4fc3d9, 0xff9fd0, 0xfff6ea, 0x8a6fe0, 0x7ee04a, 0xffcb3d];
  // un cruce al azar cerca de un sitio (entre cercaMin y cercaMax), que no sea túnel
  function cruceCerca(sitio) {
    const l = CIUDAD.nodosEn(sitio.x, sitio.z, T.cercaMin, T.cercaMax).filter(n => n.tipo !== 'tunel' && n.tipo !== 'rampa' && n.tipo !== 'viaducto' && n.vecinos.length);
    return l.length ? l[(azar() * l.length) | 0] : CIUDAD.nodoCercano(sitio.x, sitio.z);
  }
  function nuevo(sitio) {
    const n = cruceCerca(sitio), salidas = n.vecinos.filter(v => CIUDAD.sePuede(n.id, v)), b = salidas.length ? salidas[(azar() * salidas.length) | 0] : n.vecinos[0];
    const c = CONDUCTOR.nuevo(n.id, b, lerp(T.vel[0], T.vel[1], azar()), { color: COLORES[(azar() * COLORES.length) | 0], rozado: 0, tipo: 'trafico' });
    c.coche.y = n.y; return c;
  }
  function crear(mundo, jugador) {
    coches = []; azar = mulberry32(mundo.semilla || 99);
    for (let i = 0; i < T.coches; i++) coches.push(nuevo(jugador));
  }
  // devuelve los sucesos que le pasan al jugador: 'roce' (casi), 'choque-trafico'
  function paso(dt, mundo, jugador, otros) {
    const sucesos = [];
    const todos = coches.map(c => c.coche).concat(otros, [jugador]);
    for (let i = 0; i < coches.length; i++) {
      let c = coches[i];
      if (Math.hypot(c.coche.x - jugador.x, c.coche.z - jugador.z) > T.lejos) { c = coches[i] = nuevo(jugador); }   // se recicla lejos del jugador
      CONDUCTOR.paso(c, dt, mundo, todos, azar, { vmax: c.vel, acel: 8 });
      const k = c.coche;
      if (k.suelo === 'agua') COCHE.rescata(k, mundo);
      // golpes con el jugador
      const fuerza = COCHE.chocan(jugador, k);
      if (fuerza > 5) { c.parado = T.tumbado; c.rozado = 1; if (fuerza > TAXI.coche.choqueFuerte * 0.7) sucesos.push('choque-trafico'); }
      // el «casi»: pasar al lado sin tocar, rápido
      const d = Math.hypot(k.x - jugador.x, k.z - jugador.z), min = k.radio + jugador.radio;
      if (c.rozado > 0) c.rozado -= dt;
      else if (d > min && d < min + T.roce && Math.abs(jugador.v) - Math.abs(k.v) > T.roceVel * 0.6 && COCHE.rapidez(jugador) > T.roceVel) { c.rozado = 2; sucesos.push('roce'); }
    }
    // choques entre ellos (solo separar)
    for (let i = 0; i < coches.length; i++) for (let j = i + 1; j < coches.length; j++) {
      const a = coches[i].coche, b = coches[j].coche;
      if (Math.abs(a.x - b.x) < 4 && Math.abs(a.z - b.z) < 4) COCHE.chocan(a, b);
    }
    return sucesos;
  }
  return { crear, paso, get coches() { return coches; } };
})();

;
// Fans Of Taxi · POLICÍA: la de Microblizz. Tu nivel de búsqueda (0 a 3 en el prototipo) sube al chocar con una patrulla o al arrancar una
// huida; las patrullas dan vueltas como el tráfico y, si te ven con búsqueda (distancia y cono de visión), te persiguen. Los derribos:
// si empujas una patrulla contra un muro a velocidad, cae. Escapar: que nadie te vea durante el enfriamiento (más largo cuanto más nivel),
// o meterte en un escondite. Si te quedas casi parado con dos patrullas pegadas, te paran. Sin DOM ni three.
'use strict';
const POLICIA = (() => {
  const K = TAXI.policia;
  let patrullas = [], nivel = 0, visto = 0, enfriando = 0, paradoT = 0, azar = mulberry32(5), caidas = [];
  function crear(mundo, jugador) {
    patrullas = []; nivel = 0; visto = 0; enfriando = 0; paradoT = 0; caidas = []; azar = mulberry32((mundo.semilla || 0) + 5);
    for (let i = 0; i < K.patrullas; i++) patrullas.push(nueva(jugador, 140, 320));
  }
  // una patrulla nueva en un cruce a cierta distancia del jugador (persiguiendo, cerca y fuera de su vista)
  function nueva(cerca, rMin = 90, rMax = 200) {
    const l = CIUDAD.nodosEn(cerca.x, cerca.z, rMin, rMax).filter(n => n.tipo !== 'tunel' && n.tipo !== 'rampa' && n.tipo !== 'viaducto' && n.vecinos.length);
    const n = l.length ? l[(azar() * l.length) | 0] : CIUDAD.nodoCercano(cerca.x, cerca.z);
    const salidas = n.vecinos.filter(v => CIUDAD.sePuede(n.id, v)), b = salidas.length ? salidas[(azar() * salidas.length) | 0] : n.vecinos[0];
    const p = CONDUCTOR.nuevo(n.id, b, 13, { tipo: 'policia', persigue: false, vida: K.vida, empujada: 0, replan: 0, sirena: 0 });
    p.coche.y = n.y; return p;
  }
  const teVe = (p, j) => {
    const dx = j.x - p.coche.x, dz = j.z - p.coche.z, d = Math.hypot(dx, dz); if (d > K.ver) return false;
    const f = COCHE.adelante(p.coche); const cos = (dx * f.x + dz * f.z) / (d || 1);
    return d < 12 || cos > Math.cos(K.cono);
  };
  const escondido = j => CIUDAD.escondites.some(e => Math.hypot(e.x - j.x, e.z - j.z) < e.radio);
  function subir(n) { nivel = clamp(Math.max(nivel, 0) + n, 0, K.porNivel.length - 1); visto = 1; }
  function poner(n) { nivel = clamp(n, 0, K.porNivel.length - 1); visto = n > 0 ? 1 : 0; if (n > 0) for (const p of patrullas) p.persigue = true; }

  // devuelve sucesos: 'visto', 'escapado', 'derribo', 'choque-policia', 'parado'
  function paso(dt, mundo, jugador, otros) {
    const sucesos = [];
    // cuántas persiguen según el nivel: se añaden o se retiran
    const deben = K.porNivel[nivel];
    let persiguen = patrullas.filter(p => p.persigue);
    while (persiguen.length < deben && nivel > 0) { const p = nueva(jugador); p.persigue = true; patrullas.push(p); persiguen.push(p); }
    const todos = patrullas.map(p => p.coche).concat(otros, [jugador]);
    let alguienVe = false;
    for (let i = 0; i < patrullas.length; i++) {
      let p = patrullas[i];
      if (!p.persigue && Math.hypot(p.coche.x - jugador.x, p.coche.z - jugador.z) > TAXI.trafico.lejos) p = patrullas[i] = nueva(jugador, 140, 320);   // las que dan vueltas, siempre cerca
      const k = p.coche;
      if (k.suelo === 'agua') COCHE.rescata(k, mundo);
      const ve = teVe(p, jugador) && !escondido(jugador) && Math.abs(k.y - jugador.y) < 6;
      if (ve && nivel > 0 && !p.persigue) { p.persigue = true; }
      if (ve && p.persigue) alguienVe = true;
      if (p.persigue) {
        p.vel = K.vel[nivel] || 24;
        // cada medio segundo, ruta hacia el cruce del jugador; cerca y a la vista, va directa
        p.replan -= dt;
        const d = Math.hypot(jugador.x - k.x, jugador.z - k.z);
        if (p.replan <= 0) { p.replan = 0.5; const mio = CIUDAD.nodoCercano(k.x, k.z, k.y).id, suyo = CIUDAD.nodoCercano(jugador.x, jugador.z, jugador.y).id; p.ruta = CIUDAD.camino(p.hasta, suyo); p.ruta_i = 0; p.prox = p.ruta[1] === undefined ? null : p.ruta[1]; if (p.ruta.length < 2 && mio !== suyo) p.ruta = null; }
        if (d < 28 && ve) {
          const px = jugador.x + Math.sin(jugador.ang) * jugador.v * 0.5, pz = jugador.z + Math.cos(jugador.ang) * jugador.v * 0.5;   // adonde va a estar
          const quiere = Math.atan2(px - k.x, pz - k.z); let dif = quiere - k.ang; while (dif > Math.PI) dif -= 2 * Math.PI; while (dif < -Math.PI) dif += 2 * Math.PI;
          COCHE.paso(k, { giro: clamp(dif * 2.5, -1, 1), gas: 1, freno: 0 }, dt, mundo, { vmax: K.vel[nivel] || 24, acel: 12 });
          const n = CIUDAD.nodoCercano(k.x, k.z, k.y); p.desde = p.hasta = n.id; p.objetivo = { x: n.x, z: n.z }; p.ruta = null;   // al volver al carril, desde el cruce más cercano
        } else CONDUCTOR.paso(p, dt, mundo, todos.filter(o => o !== jugador), azar, { vmax: K.vel[nivel] || 24, acel: 12 });
      } else { p.vel = 13; CONDUCTOR.paso(p, dt, mundo, todos, azar, { vmax: 13, acel: 8 }); }
      // golpes con el jugador: te sube la búsqueda; si la empujas fuerte, la dejas tocada
      const fuerza = COCHE.chocan(jugador, k);
      if (fuerza > 4) {
        if (nivel === 0) { subir(K.calorChoque); sucesos.push('visto'); }
        p.persigue = true; alguienVe = true;
        if (fuerza > 9) { p.empujada = K.empujon; p.vida -= 1; sucesos.push('choque-policia'); }
      }
      if (p.empujada > 0) p.empujada -= dt;
      // derribo: contra un muro rápido tras un empujón tuyo, o sin vida
      if ((k.golpe > K.derriboVel && p.empujada > 0) || p.vida <= 0) { caidas.push({ x: k.x, z: k.z, ang: k.ang, t: 2.5 }); p.muerta = true; sucesos.push('derribo'); }
    }
    patrullas = patrullas.filter(p => !p.muerta);
    for (let i = 0; i < patrullas.length; i++) for (let j = i + 1; j < patrullas.length; j++) COCHE.chocan(patrullas[i].coche, patrullas[j].coche);
    for (const c of caidas) c.t -= dt; caidas = caidas.filter(c => c.t > 0);
    // ¿te paran? casi quieto con dos patrullas pegadas
    if (nivel > 0) {
      const pegadas = patrullas.filter(p => p.persigue && Math.hypot(p.coche.x - jugador.x, p.coche.z - jugador.z) < K.pegados).length;
      if (pegadas >= 2 && COCHE.rapidez(jugador) < 3) { paradoT += dt; if (paradoT > K.parar) { sucesos.push('parado'); poner(0); for (const p of patrullas) p.persigue = false; paradoT = 0; } } else paradoT = Math.max(0, paradoT - dt);
      // escapar: nadie te ve durante el enfriamiento
      if (alguienVe) { enfriando = 0; if (visto === 0) sucesos.push('visto'); visto = 1; }
      else { enfriando += dt; if (enfriando > K.enfriar[nivel]) { poner(0); enfriando = 0; for (const p of patrullas) p.persigue = false; sucesos.push('escapado'); } }
    }
    return sucesos;
  }
  const estado = () => ({ nivel, enfriando, enfriar: K.enfriar[nivel], teVen: visto === 1 && enfriando < 0.5, paradoT });
  return { crear, paso, subir, poner, estado, get patrullas() { return patrullas; }, get caidas() { return caidas; }, get nivel() { return nivel; } };
})();

;
// Fans Of Taxi · PASAJEROS: durante el turno de taxi aparecen en las aceras con su círculo de color (lo lejos que van) y su personaje de la
// serie; te paras a su lado para que suba, el camino hasta su destino se marca con puntos y, al llegar y parar, cobras según la distancia
// y los segundos que sumas al reloj según lo rápido que has ido. Cada pasajero tiene su propia paciencia. Sin DOM ni three.
'use strict';
const PASAJEROS = (() => {
  const K = TAXI.pasajeros;
  // los personajes de la serie que cogen el taxi, con su frase al subir y al bajar (la unidad dibujada vendrá del arte de core más adelante)
  const TIPOS = [
    { id: 'becario', nombre: 'Becario', color: 0x2e8bff, sube: '¡A la Torre, que llego tarde otra vez!', baja: 'Gracias. Me descontarán el taxi de la nómina.' },
    { id: 'progamer', nombre: 'ProGamer', color: 0x7ee04a, sube: 'A la LAN Party. Si pierdo la ranked por ti, te reporto.', baja: 'GG. Propina si no te vuelvo a ver.' },
    { id: 'skeleton', nombre: 'SkeletonCrew', color: 0xfff6ea, sube: 'A la Cripta antes del amanecer, por favor.', baja: 'Buen viaje. Tenía los huesos de corbata.' },
    { id: 'streamking', nombre: 'StreamKing', color: 0xff4b5c, sube: '¡Estamos en directo, chat! Dale caña.', baja: '¡Clip! Mañana lo subo.' },
    { id: 'snackmom', nombre: 'SnackMom', color: 0xff9fd0, sube: 'Despacito, que llevo la compra.', baja: 'Toma un bocadillo. Y la propina.' },
    { id: 'noob', nombre: 'Noob', color: 0xffcb3d, sube: '¿Cómo se abre la puerta? Ah, ya.', baja: '¿Esto era aquí? Bueno, vale.' },
    { id: 'lola', nombre: 'Lola', color: 0xa3325e, sube: 'Hola, soy yo. Hoy voy de pasajera.', baja: 'Por el parque se llega antes. Guiño.' },
  ];
  let esperando = [], dentro = null, azar = mulberry32(3), vistoDestino = null;
  function crear(semilla) { esperando = []; dentro = null; azar = mulberry32(semilla || 3); }
  let cercaDe = null;
  const nuevo = () => {
    const sitio = CIUDAD.puntoAcera(azar, cercaDe, K.cerca);
    let destino, d = 0, intentos = 0;
    do { destino = CIUDAD.puntoAcera(azar, sitio, K.viaje[1]); d = Math.hypot(destino.x - sitio.x, destino.z - sitio.z); } while ((d < K.viaje[0] || destino.manzana === sitio.manzana) && ++intentos < 20);
    const tramo = K.colores.find(c => d <= c.hasta);
    return { ...sitio, tipo: TIPOS[(azar() * TIPOS.length) | 0], destino, distancia: d, tramo, paciencia: K.paciencia * d / K.velPar, t: 0, subiendo: 0 };
  };
  function llenar(n = K.cuantos, cerca) { if (cerca) cercaDe = cerca; while (esperando.length < n) esperando.push(nuevo()); }
  function vaciar() { esperando = []; dentro = null; }

  // sucesos: { tipo: 'sube' | 'baja' | 'harto', ... }
  function paso(dt, jugador, enTurno) {
    const sucesos = [];
    if (!enTurno) return sucesos;
    const quieto = COCHE.rapidez(jugador) < K.paradoVel && !jugador.aire;
    cercaDe = jugador;
    if (!dentro) {
      esperando = esperando.filter(p => Math.hypot(p.x - jugador.x, p.z - jugador.z) < K.cerca * 2.2);   // los que se quedan muy lejos se van
      for (const p of esperando) {
        p.t += dt;
        if (quieto && Math.hypot(p.x - jugador.x, p.z - jugador.z) < K.recoger) {
          p.subiendo += dt;
          if (p.subiendo >= K.subir) {
            dentro = p; dentro.viaje = 0; esperando = esperando.filter(q => q !== p);
            const desde = CIUDAD.nodoCercano(jugador.x, jugador.z, jugador.y).id, hasta = CIUDAD.nodoCercano(p.destino.x, p.destino.z).id;
            dentro.camino = CIUDAD.camino(desde, hasta).map(id => CIUDAD.nodos[id]);
            sucesos.push({ tipo: 'sube', pasajero: p }); break;
          }
        } else p.subiendo = 0;
      }
    } else {
      dentro.viaje += dt;
      if (dentro.viaje > dentro.paciencia) { sucesos.push({ tipo: 'harto', pasajero: dentro }); dentro = null; }
      else if (quieto && Math.hypot(dentro.destino.x - jugador.x, dentro.destino.z - jugador.z) < K.dejar) {
        dentro.bajando = (dentro.bajando || 0) + dt;
        if (dentro.bajando >= K.subir) {
          const par = dentro.distancia / K.velPar, parte = dentro.viaje / par;
          const bono = K.bonos.find(b => parte <= b[0]) || [0, 0, 'LENTO'];
          const dinero = Math.round(dentro.tramo.tarifa + dentro.distancia * K.porMetro);
          sucesos.push({ tipo: 'baja', pasajero: dentro, dinero, segundos: bono[1], etiqueta: bono[2] });
          dentro = null;
        }
      } else dentro.bajando = 0;
    }
    llenar();
    return sucesos;
  }
  return { crear, llenar, vaciar, paso, TIPOS, get esperando() { return esperando; }, get dentro() { return dentro; } };
})();
