// Fans Of · paquete games/rally/paquetes/juego.js (construir, ADR 276): 24 archivos; la tabla de líneas va en games/rally/paquetes/juego.js.lineas.json
// Fans of Rally · datos · PILOTOS: los Animales Locos (eliges uno) y los coches de Microblizz (los rivales). Cada piloto lleva los colores
// de su coche, que pinta adaptadores/hojas.js en lonchas, y tres cifras que multiplican las del coche de AJUSTES: velocidad (la punta),
// agarre (lo que derrapa) y aceleracion. Las tres suman 3 en todos: ninguno es mejor en todo.
'use strict';
RA.PILOTOS = RA.congela([
  { id: 'bunny', nombre: 'CrazyBunny', lema: 'Salta los baches. Literalmente.', velocidad: 1.06, agarre: 0.94, aceleracion: 1,
    colores: { base: '#26262e', medio: '#1a1a20', borde: '#09090c', raya: '#ff8a1f', rayaS: '#c9560a', techo: '#ff8a1f' } },
  { id: 'squirrel', nombre: 'MadSquirrel', lema: 'Arranca antes que el semáforo.', velocidad: 0.95, agarre: 0.97, aceleracion: 1.08,
    colores: { base: '#e2452f', medio: '#b8321f', borde: '#6e1a10', raya: '#ffd23f', rayaS: '#d9a514', techo: '#ffd23f' } },
  { id: 'beaver', nombre: 'BoomBeaver', lema: 'Si no hay camino, lo abre.', velocidad: 1.02, agarre: 1, aceleracion: 0.98,
    colores: { base: '#8a5a2b', medio: '#6c4420', borde: '#3a230e', raya: '#f2f5ff', rayaS: '#c9d2ee', techo: '#e2452f' } },
  { id: 'fox', nombre: 'SlyFox', lema: 'Nadie le ve adelantar.', velocidad: 1.04, agarre: 1.02, aceleracion: 0.94,
    colores: { base: '#ff7a1a', medio: '#d65f0c', borde: '#7a3306', raya: '#f2f5ff', rayaS: '#c9d2ee', techo: '#26262e' } },
  { id: 'meercat', nombre: 'MeerCat', lema: 'Lleva botiquín. Por si acaso.', velocidad: 0.96, agarre: 1.08, aceleracion: 0.96,
    colores: { base: '#f2f5ff', medio: '#c9d2ee', borde: '#5a6684', raya: '#ff4f86', rayaS: '#c42f62', techo: '#ff4f86' } },
  { id: 'mechavaca', nombre: 'MechaVaca', lema: 'Rosa, blindada y sin frenos.', velocidad: 1.08, agarre: 0.96, aceleracion: 0.96,
    colores: { base: '#ff6fb1', medio: '#e04d93', borde: '#7c1f4e', raya: '#f2f5ff', rayaS: '#c9d2ee', techo: '#26262e' } },
]);
// los de Microblizz: coches de empresa, todos iguales salvo el color del departamento
RA.RIVALES = RA.congela([
  { id: 'rrhh', nombre: 'Lola (RR. HH.)', colores: { base: '#2f8fd8', medio: '#1c6fb8', borde: '#0c315a', raya: '#f2f5ff', rayaS: '#c9d2ee', techo: '#f2f5ff' } },
  { id: 'conta', nombre: 'Contabilidad', colores: { base: '#4fae3c', medio: '#2f7d32', borde: '#163d18', raya: '#f2f5ff', rayaS: '#c9d2ee', techo: '#ffd23f' } },
  { id: 'marketing', nombre: 'Marketing', colores: { base: '#ffd23f', medio: '#d9a514', borde: '#6a4c06', raya: '#2f8fd8', rayaS: '#1c5fa8', techo: '#2f8fd8' } },
  { id: 'legal', nombre: 'Asesoría Legal', colores: { base: '#0f2a5c', medio: '#0a1d42', borde: '#040b1c', raya: '#ffd23f', rayaS: '#d9a514', techo: '#ffd23f' } },
  { id: 'ceo', nombre: 'El CEO', colores: { base: '#f2f5ff', medio: '#c9d2ee', borde: '#5a6684', raya: '#2f8fd8', rayaS: '#1c5fa8', techo: '#0f2a5c' } },
]);

;
// Fans of Rally · datos · TRAMOS: los tres circuitos del campeonato, en el orden en que se corren. Cada uno trae los puntos por los que
// pasa la carretera (se unen con una curva suave en dominio/pista.js), su ancho, el suelo de cada trozo (desde qué parte de la vuelta),
// el tiempo que da (en vueltas de referencia, ver dominio/carrera.js), los colores del paisaje, qué adornos salen a los lados y su música.
'use strict';
RA.TRAMOS = RA.congela([
  {
    id: 'desierto', nombre: 'Desierto', lema: 'Tierra suelta y rectas largas. Derrapa con alegría.',
    ancho: 104,
    puntos: [[600, 260], [1150, 220], [1700, 300], [1960, 560], [1860, 860], [1520, 960], [1560, 1240], [1880, 1420], [1820, 1760],
      [1420, 1900], [980, 1800], [760, 1500], [460, 1620], [220, 1380], [300, 980], [560, 760], [360, 500]],
    suelos: [[0, 'asfalto'], [0.06, 'tierra'], [0.55, 'asfalto'], [0.62, 'tierra']],
    tiempo: { inicial: 0.62, porControl: 0.36 },
    paisaje: { fuera: '#e2b46a', fuera2: '#d29f55', fuera3: '#f0c886', borde: '#c98f45' },
    adornos: ['cactus', 'roca', 'palmera'], densidad: 0.55,
    musica: 'raDesierto',
  },
  {
    id: 'bosque', nombre: 'Bosque', lema: 'Barro, curvas cerradas y árboles muy cerca.',
    ancho: 90,
    puntos: [[500, 300], [900, 260], [1180, 420], [1460, 300], [1760, 420], [1720, 760], [1420, 860], [1600, 1120], [1880, 1240],
      [1820, 1600], [1460, 1700], [1180, 1500], [900, 1680], [560, 1720], [300, 1500], [420, 1180], [700, 1040], [520, 760], [260, 560]],
    suelos: [[0, 'asfalto'], [0.1, 'tierra'], [0.3, 'barro'], [0.45, 'tierra'], [0.7, 'barro'], [0.82, 'asfalto']],
    tiempo: { inicial: 0.62, porControl: 0.37 },
    paisaje: { fuera: '#3f8f35', fuera2: '#2f7428', fuera3: '#58a844', borde: '#5b4a2a' },
    adornos: ['arbol', 'arbol', 'tronco', 'roca'], densidad: 0.7,
    musica: 'animales',
  },
  {
    id: 'montana', nombre: 'Montaña', lema: 'Asfalto y nieve. Las horquillas no perdonan.',
    ancho: 84,
    puntos: [[400, 280], [820, 240], [1060, 460], [880, 700], [1160, 860], [1520, 700], [1840, 820], [1880, 1180], [1580, 1300],
      [1360, 1560], [1700, 1760], [1500, 1980], [1060, 1900], [900, 1600], [620, 1820], [300, 1640], [420, 1260], [220, 1000], [460, 760], [240, 500]],
    suelos: [[0, 'asfalto'], [0.22, 'nieve'], [0.48, 'asfalto'], [0.66, 'nieve'], [0.88, 'asfalto']],
    tiempo: { inicial: 0.64, porControl: 0.38 },
    paisaje: { fuera: '#f2f7ff', fuera2: '#dde7f4', fuera3: '#ffffff', borde: '#7488a8' },
    adornos: ['pinoNevado', 'pinoNevado', 'rocaNieve'], densidad: 0.6,
    musica: 'raMontana',
  },
]);
// los colores de cada suelo de la carretera (el grano se pone al pintarla)
RA.COLOR_SUELO = RA.congela({
  asfalto: ['#3a3a42', '#55555f', '#2a2a30'],
  tierra: ['#b9783e', '#cf9256', '#9a5f2c'],
  barro: ['#6b4a2c', '#7f5a37', '#4f351e'],
  nieve: ['#b9c9de', '#cbd8ea', '#9fb2cc'],   // nieve pisada: más oscura que la de fuera para que se vea el camino
});

;
// Fans of Rally · datos · TEXTOS: lo que canta el copiloto y los letreros de la carrera. Se escriben en español y la pantalla los pasa
// por tr() al enseñarlos (el inglés está en idioma/en.js).
'use strict';
RA.TEXTOS = RA.congela({
  copiloto: {
    'facil-derecha': '¡Fácil derecha!', 'facil-izquierda': '¡Fácil izquierda!',
    'media-derecha': 'Media derecha', 'media-izquierda': 'Media izquierda',
    'fuerte-derecha': '¡Fuerte derecha!', 'fuerte-izquierda': '¡Fuerte izquierda!',
    'horquilla-derecha': '¡Horquilla derecha!', 'horquilla-izquierda': '¡Horquilla izquierda!',
  },
  suelos: { asfalto: 'Asfalto', tierra: 'Tierra', barro: 'Barro', nieve: 'Nieve', fuera: 'Fuera' },
  salida: '¡YA!',
  control: '¡MÁS TIEMPO!',
  ultimaVuelta: 'ÚLTIMA VUELTA',
  meta: '¡META!',
  sinTiempo: 'SIN TIEMPO',
  mejorVuelta: '¡MEJOR VUELTA!',
});

;
// Fans of Rally · dominio · PISTA: convierte los puntos de un tramo en una carretera de verdad: una curva cerrada y suave (Catmull-Rom)
// partida en muestras cada `paso` píxeles, con su ángulo, su curvatura, la distancia desde la salida y el suelo de cada una.
// También dice cuál es la muestra más cercana a un punto (buscando cerca de la última, que es lo normal en una carrera) y si ese
// punto está dentro de la carretera. Pura: sin pantalla ni reloj.
'use strict';
RA.Pista = (() => {
  function curvaCerrada(puntos, porTramo) {
    const n = puntos.length, out = [];
    for (let i = 0; i < n; i++) {
      const a = puntos[(i - 1 + n) % n], b = puntos[i], c = puntos[(i + 1) % n], d = puntos[(i + 2) % n];
      for (let k = 0; k < porTramo; k++) {
        const t = k / porTramo, t2 = t * t, t3 = t2 * t;
        const q = j => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3);
        out.push([q(0), q(1)]);
      }
    }
    return out;
  }
  // reparte la curva en muestras a la misma distancia unas de otras
  function remuestrea(curva, paso) {
    const out = [curva[0]];
    let resto = 0;
    for (let i = 0; i < curva.length; i++) {
      const [x0, y0] = curva[i], [x1, y1] = curva[(i + 1) % curva.length];
      const largo = Math.hypot(x1 - x0, y1 - y0);
      let d = paso - resto;
      while (d <= largo) { out.push([x0 + (x1 - x0) * d / largo, y0 + (y1 - y0) * d / largo]); d += paso; }
      resto = largo - (d - paso);
    }
    if (Math.hypot(out[out.length - 1][0] - out[0][0], out[out.length - 1][1] - out[0][1]) < paso * 0.5) out.pop();
    return out;
  }
  function sueloEn(suelos, fraccion) {
    let s = suelos[0][1];
    for (const [desde, nombre] of suelos) if (fraccion >= desde) s = nombre;
    return s;
  }
  function crea(tramo, paso = 4) {
    const pts = remuestrea(curvaCerrada(tramo.puntos, 40), paso), n = pts.length;
    const x = new Float32Array(n), y = new Float32Array(n), ang = new Float32Array(n), curv = new Float32Array(n), suelo = [];
    for (let i = 0; i < n; i++) { x[i] = pts[i][0]; y[i] = pts[i][1]; }
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; ang[i] = Math.atan2(y[j] - y[i], x[j] - x[i]); }
    for (let i = 0; i < n; i++) { curv[i] = RA.difAngulo(ang[(i - 1 + n) % n], ang[i]) / paso; suelo.push(sueloEn(tramo.suelos, i / n)); }
    return RA.congela({ id: tramo.id, n, paso, largo: n * paso, ancho: tramo.ancho, x, y, ang, curv, suelo });
  }
  // la muestra más cercana a (px, py), buscando alrededor de `pista`, la que se usó la última vez (-1 = buscar en toda la pista)
  function cercana(p, px, py, pista = -1) {
    let mejor = 0, dm = Infinity;
    const desde = pista < 0 ? 0 : pista - 25, hasta = pista < 0 ? p.n : pista + 60;
    for (let k = desde; k < hasta; k++) {
      const i = ((k % p.n) + p.n) % p.n, d = (p.x[i] - px) ** 2 + (p.y[i] - py) ** 2;
      if (d < dm) { dm = d; mejor = i; }
    }
    return { i: mejor, distancia: Math.sqrt(dm) };
  }
  const dentro = (p, distancia) => distancia <= p.ancho / 2;
  // el suelo que pisa un coche: el de la carretera o «fuera»
  const sueloBajo = (p, i, distancia) => (dentro(p, distancia) ? p.suelo[i] : 'fuera');
  return { crea, cercana, dentro, sueloBajo };
})();

;
// Fans of Rally · dominio · COCHE: la física arcade de un coche. El morro apunta a `ang`; la marcha (vx, vy) sigue al morro más o menos
// deprisa según el agarre del suelo, y esa diferencia es el derrape. Recibe los mandos (giro -1..1, gas 0..1, freno 0..1), el suelo
// que pisa y el tiempo, y devuelve el coche nuevo: nunca cambia el que le dan. Pura: sin pantalla ni reloj.
'use strict';
RA.Coche = (() => {
  // las cifras de un coche con su piloto: las de AJUSTES.coche multiplicadas por las del piloto (los rivales van con 1)
  function ficha(reglas, piloto = {}) {
    return RA.congela({
      ...reglas,
      velocidadMax: reglas.velocidadMax * (piloto.velocidad || 1),
      agarre: reglas.agarre * (piloto.agarre || 1),
      aceleracion: reglas.aceleracion * (piloto.aceleracion || 1),
    });
  }
  const nuevo = (x, y, ang) => RA.congela({ x, y, ang, vel: 0, vx: 0, vy: 0, derrape: 0 });

  function velocidadNueva(c, m, f, s, dt) {
    const punta = f.velocidadMax * s.punta;
    let vel = c.vel;
    if (m.freno > 0 && vel > 0) vel -= f.frenada * m.freno * dt;
    else if (m.freno > 0) vel -= f.aceleracion * 0.5 * m.freno * dt;
    vel += f.aceleracion * m.gas * dt * (vel > punta ? 0 : 1);
    vel -= vel * (f.rozamiento * (1 - m.gas) + s.arrastre) * dt;
    if (vel > punta) vel += (punta - vel) * Math.min(1, 2.5 * dt);   // al salir a la arena frena, pero no en seco
    return RA.limita(vel, -f.marchaAtras, f.velocidadMax * 1.2);
  }
  function paso(c, m, f, s, dt) {
    const vel = velocidadNueva(c, m, f, s, dt);
    const fuerzaGiro = Math.min(1, Math.abs(vel) / f.velocidadGiroPleno) * Math.sign(vel || 1);
    const ang = c.ang + m.giro * f.giro * fuerzaGiro * dt * (0.85 + 0.15 * (1 - s.agarre));
    const fx = Math.cos(ang) * vel, fy = Math.sin(ang) * vel;
    const sigue = Math.min(1, f.agarre * s.agarre * dt);
    const vx = c.vx + (fx - c.vx) * sigue, vy = c.vy + (fy - c.vy) * sigue;
    const derrape = Math.abs(RA.difAngulo(Math.atan2(vy, vx), ang)) * (Math.hypot(vx, vy) > 40 ? 1 : 0);
    return RA.congela({ x: c.x + vx * dt, y: c.y + vy * dt, ang, vel, vx, vy, derrape: Math.min(derrape, Math.PI / 2) });
  }
  // dos coches que se tocan se separan, se empujan y se reparten el golpe (devuelve los dos nuevos, o los mismos si no se tocan)
  function choque(a, b, radio) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), minimo = radio * 2;
    if (d >= minimo || d === 0) return [a, b];
    const nx = dx / d, ny = dy / d, empuje = (minimo - d) / 2;
    const golpe = (c, s) => RA.congela({ ...c, x: c.x - nx * empuje * s, y: c.y - ny * empuje * s, vel: c.vel * 0.93, vx: c.vx * 0.93 - nx * 20 * s, vy: c.vy * 0.93 - ny * 20 * s });
    return [golpe(a, 1), golpe(b, -1)];
  }
  // contra algo fijo (árbol, roca…): se le saca fuera y rebota perdiendo casi toda la velocidad (devuelve el mismo si no lo toca)
  function choqueFijo(c, o, radio) {
    const dx = c.x - o.x, dy = c.y - o.y, d = Math.hypot(dx, dy), minimo = radio + o.r;
    if (d >= minimo || d === 0) return c;
    const nx = dx / d, ny = dy / d, contra = c.vx * nx + c.vy * ny;
    const vx = (c.vx - 1.5 * Math.min(0, contra) * nx) * 0.45, vy = (c.vy - 1.5 * Math.min(0, contra) * ny) * 0.45;
    return RA.congela({ ...c, x: o.x + nx * minimo, y: o.y + ny * minimo, vx, vy, vel: c.vel * 0.35 });
  }
  const kmh = (c, f) => Math.round(Math.abs(Math.hypot(c.vx, c.vy)) * f.kmh);
  return { ficha, nuevo, paso, choque, choqueFijo, kmh };
})();

;
// Fans of Rally · dominio · IA: lo que hacen los rivales de Microblizz. Miran un punto de la carretera por delante (más lejos cuanto más
// corren, y un poco a un lado: cada uno lleva su carril), giran hacia él y eligen la velocidad según la curva más cerrada que viene.
// `pericia` (0..1) es lo que se atreven; `goma` (-1..1) les hace aflojar si vas muy atrás o apretar si vas muy delante. Pura.
'use strict';
RA.IA = (() => {
  function curvaQueViene(pista, i, muestras) {
    let max = 0;
    for (let k = 0; k < muestras; k++) max = Math.max(max, Math.abs(pista.curv[(i + k) % pista.n]));
    return max;
  }
  function puntoObjetivo(pista, i, adelanto, carril) {
    const j = (i + adelanto) % pista.n, a = pista.ang[j] + Math.PI / 2, lado = carril * pista.ancho;
    return [pista.x[j] + Math.cos(a) * lado, pista.y[j] + Math.sin(a) * lado];
  }
  // c: el coche; f: su ficha; i: su muestra de la pista; r: AJUSTES.ia; yo: { pericia, carril, goma }
  function mandos(c, f, pista, i, r, yo) {
    const adelanto = Math.round((r.mira + Math.abs(c.vel) * r.miraPorVelocidad) / pista.paso);
    const [tx, ty] = puntoObjetivo(pista, i, adelanto, yo.carril);
    const giro = RA.limita(RA.difAngulo(c.ang, Math.atan2(ty - c.y, tx - c.x)) * 2.4, -1, 1);
    const curva = curvaQueViene(pista, i, Math.max(20, Math.round(Math.abs(c.vel) * 0.9 / pista.paso)));
    const quiere = Math.min(f.velocidadMax, Math.sqrt(r.curvaLateral / Math.max(curva, 1e-4))) * yo.pericia * (1 + yo.goma * r.goma);
    const gas = c.vel < quiere ? 1 : 0, freno = c.vel > quiere * 1.12 ? 0.6 : 0;
    return { giro, gas, freno };
  }
  return { mandos, curvaQueViene };
})();

;
// Fans of Rally · dominio · COPILOTO: canta la próxima curva, como el copiloto de los rallies de recreativa («¡Fácil derecha!»).
// Mira cuánto gira la carretera en el trozo que viene y lo clasifica en fácil, media, fuerte u horquilla, con su lado. Solo avisa
// cuando la curva cambia; las rectas no se cantan. Pura: devuelve la clave del aviso (los textos están en datos/textos.js).
'use strict';
RA.Copiloto = (() => {
  // el giro total (en radianes, con su signo) de las `muestras` siguientes a partir de `desde`
  function giroDelTrozo(pista, desde, muestras) {
    let g = 0;
    for (let k = 0; k < muestras; k++) g += pista.curv[(desde + k) % pista.n] * pista.paso;
    return g;
  }
  const GRADOS = [[2.3, 'horquilla'], [1.35, 'fuerte'], [0.8, 'media'], [0.42, 'facil']];
  function clasifica(giro) {
    const a = Math.abs(giro);
    for (const [minimo, nombre] of GRADOS) if (a >= minimo) return { tipo: nombre, lado: giro > 0 ? 'derecha' : 'izquierda' };
    return null;
  }
  // lo que cantaría mirando desde la muestra i (avisa con unos 160 px de antelación y mira unos 260 px de curva)
  function aviso(pista, i) {
    const antes = Math.round(160 / pista.paso), largo = Math.round(260 / pista.paso);
    const c = clasifica(giroDelTrozo(pista, (i + antes) % pista.n, largo));
    return c ? `${c.tipo}-${c.lado}` : null;
  }
  return { aviso, clasifica, giroDelTrozo };
})();

;
// Fans of Rally · dominio · FANTASMA: la grabación de una vuelta (posición y morro cada `cada` segundos) y dónde estaba el coche en un
// momento dado, mezclando las dos marcas más cercanas. En la contrarreloj el fantasma de tu mejor vuelta corre contigo. Pura: el
// tiempo lo pone quien la usa.
'use strict';
RA.Fantasma = (() => {
  const nuevo = cada => ({ cada, marcas: [] });
  // apunta la marca del momento t (en segundos desde que empezó la vuelta) si ya toca
  function apunta(g, t, c) {
    if (t >= g.marcas.length * g.cada) g.marcas.push([Math.round(c.x * 10) / 10, Math.round(c.y * 10) / 10, Math.round(c.ang * 1000) / 1000]);
    return g;
  }
  function posicion(g, t) {
    if (!g || !g.marcas || g.marcas.length < 2) return null;
    const f = t / g.cada, i = Math.floor(f);
    if (i >= g.marcas.length - 1) return null;   // el fantasma ya ha llegado
    const a = g.marcas[i], b = g.marcas[i + 1], k = f - i;
    return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, ang: a[2] + RA.difAngulo(a[2], b[2]) * k };
  }
  const valido = g => !!(g && typeof g.cada === 'number' && g.cada > 0 && Array.isArray(g.marcas) && g.marcas.length > 1);
  return { nuevo, apunta, posicion, valido };
})();

;
// Fans of Rally · dominio · PAISAJE: dónde va cada adorno de un tramo (árboles, rocas, cactus…) y los arcos de los controles. Los
// reparte a los dos lados de la carretera con un azar fijo (la misma semilla, el mismo bosque) y nunca encima del camino.
// Devuelve una lista ordenada de arriba abajo, que es el orden en que se pintan. Pura.
'use strict';
RA.Paisaje = (() => {
  function azar(semilla) {
    let s = semilla >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function libre(pista, x, y, margen) {
    const c = RA.Pista.cercana(pista, x, y);
    return c.distancia > pista.ancho / 2 + margen;
  }
  function junto(pista, tramo, dado, out) {
    for (let i = 0; i < pista.n; i += Math.round(26 / pista.paso)) {
      for (const lado of [-1, 1]) {
        if (dado() > tramo.densidad) continue;
        const a = pista.ang[i] + Math.PI / 2 * lado, d = pista.ancho / 2 + 18 + dado() * 120;
        const x = pista.x[i] + Math.cos(a) * d, y = pista.y[i] + Math.sin(a) * d;
        if (libre(pista, x, y, 14)) out.push({ tipo: tramo.adornos[Math.floor(dado() * tramo.adornos.length)], x, y, variante: Math.floor(dado() * 4) });
      }
    }
  }
  function lejos(pista, tramo, dado, limites, out) {
    const [x0, y0, x1, y1] = limites, cuantos = Math.round((x1 - x0) * (y1 - y0) / 9000 * tramo.densidad);
    for (let k = 0; k < cuantos; k++) {
      const x = x0 + dado() * (x1 - x0), y = y0 + dado() * (y1 - y0);
      if (libre(pista, x, y, 40)) out.push({ tipo: tramo.adornos[Math.floor(dado() * tramo.adornos.length)], x, y, variante: Math.floor(dado() * 4) });
    }
  }
  function arcos(pista, controles) {
    return [0, ...controles].map((f, k) => {
      const i = Math.round(f * pista.n) % pista.n;
      return { tipo: k === 0 ? 'meta' : 'control', x: pista.x[i], y: pista.y[i], ang: pista.ang[i] };
    });
  }
  // limites: [x0, y0, x1, y1] del mundo; controles: AJUSTES.carrera.controles
  function reparte(pista, tramo, limites, controles, semilla = 7) {
    const dado = azar(semilla), out = [];
    junto(pista, tramo, dado, out);
    lejos(pista, tramo, dado, limites, out);
    out.push(...arcos(pista, controles));
    return out.sort((a, b) => a.y - b.y);
  }
  // el rectángulo que ocupa la pista, con un margen alrededor
  function limites(pista, margen) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < pista.n; i++) { x0 = Math.min(x0, pista.x[i]); y0 = Math.min(y0, pista.y[i]); x1 = Math.max(x1, pista.x[i]); y1 = Math.max(y1, pista.y[i]); }
    return [x0 - margen, y0 - margen, x1 + margen, y1 + margen];
  }
  // lo que ocupa cada adorno al chocar (el tronco o la base, no la copa: se pasa por debajo de las ramas)
  const RADIOS = { arbol: 5, pino: 5, pinoNevado: 5, cactus: 5, palmera: 4, roca: 9, rocaNieve: 9, tronco: 8 };
  const obstaculos = cosas => cosas.filter(c => RADIOS[c.tipo]).map(c => ({ x: c.x, y: c.y, r: RADIOS[c.tipo] }));
  return { reparte, limites, azar, obstaculos, RADIOS };
})();

;
// Fans of Rally · dominio · CARRERA: una carrera en un tramo. Coloca la parrilla (tú, el último), cuenta atrás, mueve los coches con
// los mandos que le pasan, lleva las vueltas de cada uno, los puestos y, en el campeonato, el tiempo que queda: cada control de la
// vuelta (y cada paso por meta) suma segundos, y si llega a 0 se acabó. En la contrarreloj lleva el crono y la mejor vuelta.
// paso(dt, mandos) devuelve lo que ha pasado (eventos con nombre) para que la pantalla lo cuente. Pura: el tiempo lo pone quien juega.
'use strict';
RA.Carrera = class {
  #pista; #reglas; #modo; #vueltas; #coches; #estado = 'cuenta'; #reloj = 0; #queda = 0; #cuenta;
  #tiempoVuelta = 0; #vueltasHechas = []; #controles = new Set(); #puesto = 0; #referencia; #rejilla = new Map();

  // datos: { pista, tramo, modo: 'campeonato'|'contrarreloj', reglas: AJUSTES, jugador: { ficha }, rivales: [{ id, ficha, pericia, carril }],
  //         obstaculos: [{ x, y, r }] (árboles, rocas… de RA.Paisaje.obstaculos) }
  static crea(datos) {
    if (!datos || !datos.pista || !datos.tramo) return RA.error('sin_pista');
    if (datos.modo !== 'campeonato' && datos.modo !== 'contrarreloj') return RA.error('modo_desconocido', datos.modo);
    return RA.ok(new RA.Carrera(datos));
  }
  constructor({ pista, tramo, modo, reglas, jugador, rivales = [], obstaculos = [] }) {
    this.#pista = pista; this.#reglas = reglas; this.#modo = modo;
    this.#vueltas = modo === 'campeonato' ? reglas.carrera.vueltasCampeonato : reglas.carrera.vueltasContrarreloj;
    this.#cuenta = reglas.carrera.cuentaAtras;
    this.#referencia = pista.largo / 150;                       // una vuelta de referencia: la pista entera a 150 px/s
    this.#queda = tramo.tiempo.inicial * this.#referencia;
    const lista = modo === 'campeonato' ? rivales : [];
    this.#coches = [...lista.map(r => ({ ...r, jugador: false })), { id: 'jugador', ficha: jugador.ficha, jugador: true }]
      .map((c, k) => this.#enParrilla(c, k));
    this.#tiempoPorControl = tramo.tiempo.porControl * this.#referencia;
    for (const o of obstaculos) { const k = this.#celda(o.x, o.y); if (!this.#rejilla.has(k)) this.#rejilla.set(k, []); this.#rejilla.get(k).push(o); }
  }
  #celda(x, y) { return `${Math.floor(x / 64)},${Math.floor(y / 64)}`; }
  #tiempoPorControl = 0;
  #enParrilla(c, k) {   // escalonados, uno detrás de otro: nadie empata al salir
    const p = this.#pista, i = (p.n - 8 - k * 7) % p.n, lado = (k % 2 ? 1 : -1) * p.ancho * 0.22;
    const a = p.ang[i] + Math.PI / 2;
    return { ...c, coche: RA.Coche.nuevo(p.x[i] + Math.cos(a) * lado, p.y[i] + Math.sin(a) * lado, p.ang[i]), i, vuelta: -1, llegada: 0 };
  }

  get estado() { return this.#estado; }
  get modo() { return this.#modo; }
  get vueltas() { return this.#vueltas; }
  get coches() { return this.#coches; }
  get jugador() { return this.#coches[this.#coches.length - 1]; }
  get queda() { return this.#queda; }
  get reloj() { return this.#reloj; }
  get cuenta() { return this.#cuenta; }
  get tiempoVuelta() { return this.#tiempoVuelta; }
  get vueltasHechas() { return this.#vueltasHechas.slice(); }
  get mejorVuelta() { return this.#vueltasHechas.length ? Math.min(...this.#vueltasHechas) : null; }
  get vueltaActual() { return RA.limita(this.jugador.vuelta + 1, 1, this.#vueltas); }
  get puesto() { return this.#puesto || this.#puestoDe(this.jugador); }
  get total() { return this.#coches.length; }

  #progreso(c) { return c.llegada ? 1e9 - c.llegada : c.vuelta * this.#pista.n + c.i; }
  #puestoDe(c) { const mio = this.#progreso(c); return 1 + this.#coches.filter(o => o !== c && this.#progreso(o) > mio).length; }
  // la clasificación de ahora: los coches del primero al último
  clasificacion() { return this.#coches.slice().sort((a, b) => this.#progreso(b) - this.#progreso(a)); }

  paso(dt, mandosDe) {
    if (this.#estado === 'cuenta') return this.#pasoCuenta(dt);
    if (this.#estado !== 'corriendo') return [];
    this.#reloj += dt; this.#tiempoVuelta += dt;
    const eventos = [];
    this.#coches.forEach(c => this.#mueve(c, mandosDe(c), dt, eventos));
    this.#choques(eventos);
    if (this.#modo === 'campeonato') this.#cuentaTiempo(dt, eventos);
    return eventos;
  }
  #pasoCuenta(dt) {
    const antes = Math.ceil(this.#cuenta);
    this.#cuenta -= dt;
    if (this.#cuenta <= 0) { this.#estado = 'corriendo'; return [{ tipo: 'salida' }]; }
    return Math.ceil(this.#cuenta) !== antes ? [{ tipo: 'cuenta', numero: Math.ceil(this.#cuenta) }] : [];
  }
  #mueve(c, m, dt, eventos) {
    const p = this.#pista, sitio = RA.Pista.cercana(p, c.coche.x, c.coche.y, c.i);
    const suelo = this.#reglas.suelos[RA.Pista.sueloBajo(p, sitio.i, sitio.distancia)];
    const quieto = c.llegada && !c.jugador;
    c.coche = RA.Coche.paso(c.coche, quieto ? { giro: 0, gas: 0, freno: 1 } : m, c.ficha, suelo, dt);
    c.suelo = RA.Pista.sueloBajo(p, sitio.i, sitio.distancia);
    const salto = sitio.i - c.i;
    c.i = sitio.i;
    if (salto < -p.n / 2) this.#cruzaMeta(c, eventos);
    else if (salto > p.n / 2) c.vuelta--;                        // ha cruzado la meta marcha atrás
    if (c.jugador) this.#controlesDe(c, eventos);
  }
  #cruzaMeta(c, eventos) {
    c.vuelta++;
    if (c.vuelta === 0) return;                                  // la primera vez es salir de la parrilla
    if (c.jugador) this.#vueltaDelJugador(c, eventos);
    else if (c.vuelta >= this.#vueltas && !c.llegada) c.llegada = this.#reloj;
  }
  #vueltaDelJugador(c, eventos) {
    this.#vueltasHechas.push(this.#tiempoVuelta);
    eventos.push({ tipo: 'vuelta', numero: c.vuelta, tiempo: this.#tiempoVuelta, mejor: this.#tiempoVuelta <= this.mejorVuelta });
    this.#tiempoVuelta = 0;
    if (c.vuelta >= this.#vueltas) {
      c.llegada = this.#reloj; this.#puesto = this.#puestoDe(c); this.#estado = 'fin';
      eventos.push({ tipo: 'meta', puesto: this.#puesto });
      return;
    }
    if (c.vuelta === this.#vueltas - 1) eventos.push({ tipo: 'ultimaVuelta' });
    this.#suma('meta', eventos);
  }
  #controlesDe(c, eventos) {
    if (c.vuelta < 0) return;
    this.#reglas.carrera.controles.forEach((f, k) => {
      const clave = c.vuelta * 10 + k;
      if (c.i / this.#pista.n >= f && c.i / this.#pista.n < f + 0.05 && !this.#controles.has(clave)) { this.#controles.add(clave); this.#suma('control', eventos); }
    });
  }
  #suma(donde, eventos) {
    if (this.#modo !== 'campeonato') return;
    this.#queda += this.#tiempoPorControl;
    eventos.push({ tipo: 'control', donde, extra: this.#tiempoPorControl });
  }
  #cuentaTiempo(dt, eventos) {
    this.#queda -= dt;
    if (this.#queda > 0) return;
    this.#queda = 0; this.#estado = 'sinTiempo'; this.#puesto = this.#puestoDe(this.jugador);
    eventos.push({ tipo: 'sinTiempo' });
  }
  #choques(eventos) {
    const r = this.#reglas.coche.radio, l = this.#coches;
    for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) {
      const [na, nb] = RA.Coche.choque(l[a].coche, l[b].coche, r);
      if (na !== l[a].coche && (l[a].jugador || l[b].jugador)) eventos.push({ tipo: 'golpeCoche' });
      l[a].coche = na; l[b].coche = nb;
    }
    for (const c of l) this.#contraElPaisaje(c, r, eventos);
  }
  #contraElPaisaje(c, r, eventos) {
    const cx = Math.floor(c.coche.x / 64), cy = Math.floor(c.coche.y / 64);
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cy - 1; j <= cy + 1; j++) {
      for (const o of this.#rejilla.get(`${i},${j}`) || []) {
        const antes = c.coche;
        c.coche = RA.Coche.choqueFijo(c.coche, o, r);
        if (c.coche !== antes && c.jugador) eventos.push({ tipo: 'golpe', fuerza: Math.hypot(antes.vx, antes.vy) });
      }
    }
  }
};

;
// Fans of Rally · aplicacion · SESIÓN: los casos de uso. Prepara cada carrera (pista, fichas de los coches y rivales), lleva el
// campeonato tramo a tramo con sus puntos, y guarda los récords en el almacén: la mejor vuelta y su fantasma de cada tramo en
// contrarreloj, y el mejor campeonato. Sin pantalla: la usan las pantallas de adaptadores/.
'use strict';
RA.creaSesion = ({ almacen, reglas, pilotos, rivales, tramos }) => {
  const pistas = {}, paisajes = {};
  const vacios = () => ({ piloto: pilotos[0].id, vueltas: {}, fantasmas: {}, campeonato: null });
  let records = { ...vacios(), ...(almacen.carga() || {}) };
  let temporada = null;
  const guarda = () => almacen.guarda(records);
  const pista = i => pistas[i] || (pistas[i] = RA.Pista.crea(tramos[i]));
  // dónde va cada adorno del tramo: lo mismo para lo que se ve y para lo que se choca
  const paisaje = i => paisajes[i] || (paisajes[i] = RA.Paisaje.reparte(pista(i), tramos[i], RA.Paisaje.limites(pista(i), 420), reglas.carrera.controles));
  const piloto = () => pilotos.find(p => p.id === records.piloto) || pilotos[0];

  function rivalesDe() {
    return rivales.slice(0, reglas.carrera.rivales).map((r, k) => ({
      id: r.id, ficha: RA.Coche.ficha(reglas.coche), pericia: reglas.ia.pericia[k % reglas.ia.pericia.length], carril: ((k % 3) - 1) * 0.18, goma: 0,
    }));
  }
  function carrera(modo, tramo) {
    const r = RA.Carrera.crea({ pista: pista(tramo), tramo: tramos[tramo], modo, reglas, jugador: { ficha: RA.Coche.ficha(reglas.coche, piloto()) }, rivales: rivalesDe(),
      obstaculos: RA.Paisaje.obstaculos(paisaje(tramo)) });
    return r.ok ? r.valor : null;
  }
  function eligePiloto(id) {
    if (!pilotos.some(p => p.id === id)) return RA.error('piloto_desconocido', id);
    records.piloto = id; guarda();
    return RA.ok(id);
  }
  // ---- campeonato: los tres tramos seguidos; el tiempo agotado lo acaba
  function empiezaCampeonato() {
    temporada = { tramo: 0, puntos: Object.fromEntries(['jugador', ...rivales.map(r => r.id)].map(id => [id, 0])), puestos: [], acabado: false };
    return temporada;
  }
  function apuntaCarrera(clasificacion, sinTiempo) {
    if (!temporada) return RA.error('sin_campeonato');
    if (sinTiempo) { temporada.acabado = true; temporada.sinTiempo = true; return RA.ok(temporada); }
    clasificacion.forEach((c, k) => { temporada.puntos[c.id] = (temporada.puntos[c.id] || 0) + (reglas.carrera.puntos[k] || 0); });
    temporada.puestos.push(clasificacion.findIndex(c => c.id === 'jugador') + 1);
    temporada.tramo++;
    if (temporada.tramo >= tramos.length) cierraCampeonato();
    return RA.ok(temporada);
  }
  function cierraCampeonato() {
    temporada.acabado = true;
    const yo = temporada.puntos.jugador;
    if (!records.campeonato || yo > records.campeonato.puntos) { records.campeonato = { puntos: yo, piloto: records.piloto }; temporada.record = true; guarda(); }
  }
  // la tabla del campeonato, de más a menos puntos
  const tabla = () => (temporada ? Object.entries(temporada.puntos).sort((a, b) => b[1] - a[1]) : []);
  // ---- contrarreloj: mejor vuelta y su fantasma por tramo
  function apuntaVuelta(tramo, tiempo, fantasma) {
    const id = tramos[tramo].id, antes = records.vueltas[id];
    if (antes && antes <= tiempo) return false;
    records.vueltas[id] = Math.round(tiempo * 1000) / 1000;
    if (RA.Fantasma.valido(fantasma)) records.fantasmas[id] = fantasma;
    guarda();
    return true;
  }
  const fantasmaDe = tramo => { const g = records.fantasmas[tramos[tramo].id]; return RA.Fantasma.valido(g) ? g : null; };
  const mejorVuelta = tramo => records.vueltas[tramos[tramo].id] || null;
  return {
    pista, paisaje, carrera, eligePiloto, piloto, empiezaCampeonato, apuntaCarrera, tabla, apuntaVuelta, fantasmaDe, mejorVuelta,
    get temporada() { return temporada; },
    get records() { return records; },
  };
};

;
// Fans Of · La serie: las canciones. Están escritas como partituras (no hay archivos de sonido): el motor de música las toca nota a nota.
// Una por facción, la del menú, una por jefe y las dos del final de la partida. Un juego puede añadir las suyas con Object.assign(TRACKS, {…}).
'use strict';
const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], phr: [0, 1, 3, 5, 7, 8, 10], hmin: [0, 2, 3, 5, 7, 8, 11], wt: [0, 2, 4, 6, 8, 10],
  // dórica (cuento antiguo), lidia (sueño, flotar), mixolidia (folk), pentatónica mayor y hirajoshi (Japón): las canciones de los mundos de Pop (ADR 299)
  dor: [0, 2, 3, 5, 7, 9, 10], lid: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], penta: [0, 2, 4, 7, 9], hira: [0, 2, 3, 7, 8] };
// "4 - . 2" -> [{ s: 0, v: 4, n: 2 }, { s: 3, v: 2, n: 1 }]   (s = step 0-15, n = length in steps; "-" holds, "." rests, "?" = random note)
function mseq(str) {
  const out = [];
  str.trim().split(/\s+/).forEach((t, i) => {
    if (t === '-') { if (out.length) out[out.length - 1].n++; }
    else if (t !== '.') out.push({ s: i, v: t === '?' ? '?' : (isNaN(+t) ? t : +t), n: 1 });
  });
  return out;
}
const TRACKS = (() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  const T = {
    // música de espera de Microblizz: ascensor, jazz suave, nada que ver con el caos de ahí abajo
    menu: mk({
      bpm: 92, tonic: 53, scale: 'maj', prog: [0, 5, 1, 4], seven: true, swing: 0.1, dv: 0.5,
      pad: { wave: 'triangle', vol: 0.34, lp: 1600, att: 0.25 },
      bass: { wave: 'sine', vol: 0.5, seq: 'r . . . . . f . . . r . . . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.' },
      lead: { wave: 'sine', bell: true, vol: 0.36, gate: 0.9, min: 0.9, oct: 7, up: 0, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // Animales Locos: dibujos animados, saltarín
    animales: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'square', vol: 0.16, lp: 1200, att: 0.05 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . o . r . o . r . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
      lead: { wave: 'square', vol: 0.2, gate: 0.55, lp: 4000, oct: 7, up: 7, seq: [
        '4 . 4 2 . 0 . 2 4 - . . 7 . 4 .',
        '6 . 6 4 . 1 . 4 6 - . . 8 . 6 .',
        '5 . 7 5 . 2 . 5 7 - . . 9 . 7 .',
        '5 . 3 5 . 7 . 5 7 8 9 8 7 5 4 2'] } }),
    // No-Muertos: lento, gótico, campanas de caja de música
    nomuertos: mk({
      bpm: 78, tonic: 45, scale: 'min', prog: [0, 5, 3, 4], dv: 0.8,
      pad: { wave: 'sawtooth', vol: 0.28, lp: 700, att: 0.5 },
      bass: { wave: 'triangle', vol: 0.8, oct: 0, seq: 'r - - - - - - - o . . . r . . .' },
      drums: { k: 'x.......x.x.....', t: '........x.......' },
      lead: { wave: 'sine', bell: true, vol: 0.3, gate: 1.5, min: 1.2, oct: 14, up: 0, seq: [
        '4 . . . 2 . . . 0 . . . 2 . . .',
        '5 . . . 7 . . . 5 . . . 4 . . .',
        '7 . . . 5 . . . 3 . . . 5 . . .',
        '8 . . . 6 . . . 4 . . . 6 . 7 .'] } }),
    // Streamers: pop de directo, bombo a negro y palmas
    streamers: mk({
      bpm: 124, tonic: 50, scale: 'maj', prog: [0, 4, 5, 3], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 2200, att: 0.05 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 600, seq: '. . r . . . r . . . r . . . r .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 3000, oct: 0, gate: 0.5, seq: '0 1 2 3 2 1 2 3 0 1 2 3 2 1 2 1' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 9, lp: 3500, gate: 0.8, oct: 7, up: 0, seq: [
        '2 . 4 . 7 - - . 4 . 2 . 4 - . .',
        '6 . 4 . 6 . 8 - . . 6 . 4 . 2 .',
        '5 . 7 . 9 - - . 7 . 5 . 7 - . .',
        '5 . 7 . 10 - - . 9 . 7 . 5 . 3 .'] } }),
    // Héroes: fanfarria épica, marcha y trompetas
    heroes: mk({
      bpm: 100, tonic: 48, scale: 'maj', prog: [0, 3, 4, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1400, att: 0.25 },
      bass: { wave: 'triangle', vol: 0.7, seq: 'r . . r . . r . r . . r . . . .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x.x.', t: '..............x.' },
      lead: { wave: 'sawtooth', vol: 0.22, det: 7, lp: 3000, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - . 0 . 4 - - 7 - - - 4 - . .',
        '3 - . 3 . 7 - - 10 - - - 7 - . .',
        '4 - . 4 . 8 - - 11 - - - 8 - 6 .',
        '7 - - - 4 - 7 - 9 - 8 - 7 - - -'] } }),
    // Ciberpunks: synthwave, bajo pulsante y arpegio
    ciber: mk({
      bpm: 112, tonic: 45, scale: 'min', prog: [0, 0, 6, 5], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.13, lp: 900, att: 0.3 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, oct: 0, seq: 'r r . r r . r . r r . r r . o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.1, lp: 2500, oct: 7, gate: 0.4, seq: '0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 10, lp: 2200, gate: 0.95, oct: 14, up: 0, seq: [
        '4 - - . 2 . 0 . 2 - - - . . . .',
        '4 - - . 7 - 6 - 4 - . . . . . .',
        '6 - - . 4 . 3 . 4 - - - . . 1 .',
        '5 - - . 7 - 9 - 7 - 5 - 4 - . .'] } }),
    // Memes: rápido, raro y con notas al azar (RNG)
    memes: mk({
      bpm: 140, tonic: 55, scale: 'maj', prog: [0, 3, 4, 3], swing: 0.05, dv: 1,
      pad: { wave: 'square', vol: 0.12, lp: 1500, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 900, seq: 'r . r . o . r . r . r . o . f .' },
      drums: { k: 'x..x..x...x.x...', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.19, lp: 3500, gate: 0.6, oct: 7, up: 7, seq: [
        '4 . 4 . ? . 7 - . ? . 4 . ? . 2',
        '3 . 3 . ? . 5 - . ? . 3 . ? . 7',
        '4 . 4 . ? . 6 - . ? . 4 . ? . 8',
        '3 . ? . 5 . ? . 7 . ? . 5 . ? .'] } }),
    // Jefes (y CEO de Microblizz): amenaza corporativa
    boss: mk({
      bpm: 150, tonic: 40, scale: 'phr', prog: [0, 1, 0, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 800, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: 'r r . r r . r r . r r . r . r r' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2800, gate: 0.85, oct: 14, up: 0, seq: [
        '0 . 0 . 1 - 0 . . . 3 - 1 . 0 .',
        '1 . 1 . 2 - 1 . . . 4 - 2 . 1 .',
        '0 . 0 . 1 - 0 . . . 5 - 3 . 1 .',
        '6 . 6 . 5 - 6 . . . 4 - 3 - 2 .'] } }),
    // ---- un tema por jefe de mundo (v0.9.8) ----
    // Mundo 1, SurvivalBot: robot corporativo con tecleo de oficina
    boss0: mk({
      bpm: 128, tonic: 45, scale: 'min', prog: [0, 5, 6, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 900, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      lead: { wave: 'square', vol: 0.17, gate: 0.5, lp: 3000, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 . 4 .',
        '5 . 7 . 9 . 7 . 5 . 9 . 12 . 9 .',
        '6 . 8 . 10 . 8 . 6 . 10 . 13 . 10 .',
        '4 . 6 . 8 . 6 . 4 . 8 . 11 . 7 -'] } }),
    // Mundo 2, NecroLord corrupto: órgano de catedral en menor armónica
    boss1: mk({
      bpm: 96, tonic: 50, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.2, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 500, seq: 'r - - - r - - - r - - - o - r -' },
      drums: { k: 'x.......x.......', t: '....x.......x.x.' },
      lead: { wave: 'square', vol: 0.16, det: 5, lp: 2200, gate: 0.95, oct: 7, up: 0, seq: [
        '7 - - - 6 - 7 - 9 - - - 7 - 4 -',
        '5 - - - 7 - 9 - 12 - - - 9 - 7 -',
        '3 - - - 5 - 7 - 10 - - - 8 - 7 -',
        '4 - - - 6 - 8 - 11 - - - 10 - 8 -'] } }),
    // Mundo 3, StreamKing corrupto: EDM de directo patrocinado con fallos (notas al azar)
    boss2: mk({
      bpm: 128, tonic: 47, scale: 'min', prog: [0, 5, 2, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 700, oct: 0, seq: '. . r . . . r . . . r . . . r r' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: '......x.......x.', o: '..x.......x.....' },
      arp: { wave: 'square', vol: 0.09, lp: 3200, oct: 7, gate: 0.4, seq: '0 2 1 3 0 2 1 3 0 2 1 3 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.18, det: 14, lp: 3200, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 0 . 2 . 4 . ? . 4 . 2 . 0 .',
        '0 . 0 . 2 . 4 . ? . 5 . 4 . 2 .',
        '2 . 2 . 4 . 6 . ? . 7 . 6 . 4 .',
        '6 . 6 . 8 . 9 . ? ? ? ? 8 . 6 .'] } }),
    // Mundo 4, EpicChampion corrupto: épica de guerra en menor, tambores y metales
    boss3: mk({
      bpm: 112, tonic: 50, scale: 'min', prog: [0, 5, 6, 0], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.22, lp: 1200, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.75, seq: 'r . . r . . r . r . . r . . r .' },
      drums: { k: 'x..x..x.x..x..x.', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 8, lp: 2600, att: 0.03, gate: 0.95, oct: 7, up: 0, seq: [
        '0 - - . 0 . 2 - 4 - - - 2 - 0 -',
        '5 - - . 5 . 4 - 2 - - - 4 - 5 -',
        '6 - - . 6 . 8 - 9 - - - 8 - 6 -',
        '7 - - - 4 - 7 - 9 - 7 - 4 - - -'] } }),
    // Mundo 5, CyberMarine corrupto: darksynth industrial
    boss4: mk({
      bpm: 118, tonic: 45, scale: 'phr', prog: [0, 0, 1, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.15, lp: 900, att: 0.1 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 600, oct: 0, seq: 'r r r r r r r r r r r r o o r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.08, lp: 2400, oct: 7, gate: 0.35, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 12, lp: 2000, gate: 0.95, oct: 14, up: 0, seq: [
        '0 - - - . . 1 - 0 - - - . . . .',
        '0 - - - . . 3 - 1 - - - . . . .',
        '1 - - - . . 3 - 4 - - - 3 - 1 -',
        '6 - - - 5 - 4 - 3 - 1 - 0 - - -'] } }),
    // Mundo 6, MemeLord corrupto: caos en escala de tonos enteros, con notas al azar
    boss5: mk({
      bpm: 156, tonic: 52, scale: 'wt', prog: [0, 1, 0, 2], swing: 0.12, dv: 1, crash: true,
      pad: { wave: 'square', vol: 0.12, lp: 1400, att: 0.05 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . o . r . o . r o . r . o r .' },
      drums: { k: 'x..x..x.x..x.x..', s: '....x..x....x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'square', vol: 0.18, lp: 3600, gate: 0.6, oct: 6, up: 6, seq: [
        '0 . 2 . 4 . ? . 6 . ? . 4 . 2 .',
        '1 . 3 . 5 . ? . 7 . ? . 5 . 3 .',
        '0 . 2 . 4 . ? ? ? ? 8 . 6 . 4 .',
        '2 . 4 . 6 . 8 - - . ? . ? . ? .'] } }),
    // Mundo 7 y Modo Jefe, el CEO: la música de espera del menú… en versión malvada
    boss6: mk({
      bpm: 138, tonic: 53, scale: 'hmin', prog: [0, 5, 1, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1100, att: 0.08 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, seq: 'r . r r . r r . r . r r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 10, lp: 2600, gate: 0.9, oct: 7, up: 7, seq: [
        '4 . . . 2 . 4 . 6 . . . 4 . . .',
        '5 . . . 4 . 2 . 4 . . . 2 . . .',
        '3 . . . 4 . 5 . 4 . 3 . 1 . . .',
        '4 . . . 6 . 5 . 3 . . . 4 . . .'] } }),
    // ---- v0.9.13: facciones nuevas
    // Comunidad Gamer: chiptune con ritmo de torneo
    gamer: mk({
      bpm: 136, tonic: 50, scale: 'min', prog: [0, 5, 2, 6], dv: 1,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 1600, att: 0.03 },
      bass: { wave: 'square', vol: 0.4, lp: 800, seq: 'r . r r . r . r r . r . o . r .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', o: '......x.......x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3400, oct: 7, gate: 0.4, seq: '0 1 2 3 2 1 0 1 0 1 2 3 2 1 0 2' },
      lead: { wave: 'square', vol: 0.17, lp: 3600, gate: 0.7, oct: 14, up: 0, seq: [
        '0 . 2 . 4 . 2 . 0 . 4 . 7 - . .',
        '5 . 4 . 2 . 0 . 2 . 4 . 5 - . .',
        '2 . 4 . 5 . 4 . 2 . 5 . 9 - . .',
        '6 . 5 . 4 . 2 . 1 . 2 . 4 - 6 .'] } }),
    // Olvidados: 8 bits nostálgicos, como un juego que nunca salió
    olvidados: mk({
      bpm: 112, tonic: 52, scale: 'maj', prog: [0, 4, 5, 3], swing: 0.08, dv: 0.9,
      pad: { wave: 'triangle', vol: 0.16, lp: 1200, att: 0.08 },
      bass: { wave: 'triangle', vol: 0.5, seq: 'r . . r . . r . r . . r . . o .' },
      drums: { k: 'x.......x.......', s: '....x.......x...', h: '..x...x...x...x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2400, oct: 7, gate: 0.5, seq: '0 1 2 1 0 1 2 3 0 1 2 1 0 1 2 3' },
      lead: { wave: 'square', vol: 0.15, lp: 2600, gate: 0.85, oct: 7, up: 7, seq: [
        '4 - - . 2 . 4 . 7 - - . 6 - 4 .',
        '4 - - . 1 . 4 . 6 - - . 4 - 1 .',
        '5 - - . 4 . 2 . 4 - - . 2 - 0 .',
        '3 - - . 4 . 5 . 6 - - - 4 - - .'] } }),
    // Cultura Pop: fanfarria de película taquillera
    pop: mk({
      bpm: 120, tonic: 48, scale: 'maj', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 1400, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.42, lp: 700, seq: 'r . . r r . . . r . . r r . o .' },
      drums: { k: 'x.....x.x.......', s: '....x.......x..x', t: '..............x.', h: 'x.x.x.x.x.x.x.x.' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 8, lp: 3000, gate: 0.9, oct: 7, up: 0, seq: [
        '4 - - 4 7 - - - 9 - 7 - 4 - - -',
        '5 - - 5 7 - - - 9 - 11 - 12 - - -',
        '10 - - 9 7 - - - 5 - 7 - 9 - - -',
        '11 - - - 9 - 7 - 8 - - - 11 - - -'] } }),
    // Mundo 8, VikingoPerdido corrupto: marcha vikinga con tambores de guerra
    boss7: mk({
      bpm: 104, tonic: 45, scale: 'min', prog: [0, 6, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.18, lp: 900, att: 0.1 },
      bass: { wave: 'square', vol: 0.45, lp: 600, oct: 0, seq: 'r . r . r . r . r . r . r r r .' },
      drums: { k: 'x...x...x...x.x.', t: '..x...x...x.xx..', s: '....x.......x...' },
      lead: { wave: 'square', vol: 0.18, det: 6, lp: 2400, gate: 0.85, oct: 7, up: 0, seq: [
        '0 - - 2 3 - 2 - 0 - - - 4 - 3 -',
        '6 - - 5 4 - 3 - 4 - - - 2 - - -',
        '5 - - 4 3 - 2 - 3 - - - 5 - 7 -',
        '6 - - - 4 - - - 6 - 5 - 4 - - -'] } }),
    // Mundo 9, PayStation sin lector: música de tienda de consolas, pero fría y amenazante
    boss8: mk({
      bpm: 132, tonic: 47, scale: 'hmin', prog: [0, 5, 3, 4], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1300, att: 0.04 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 650, oct: 0, seq: 'r . r . . r . r r . r . . r o .' },
      drums: { k: 'x...x...x...x...', c: '....x.......x...', h: 'x.xxx.xxx.xxx.xx' },
      arp: { wave: 'triangle', vol: 0.09, lp: 3200, oct: 7, gate: 0.5, seq: '0 2 1 3 0 2 1 3 0 2 1 3 3 2 1 0' },
      lead: { wave: 'sawtooth', vol: 0.19, det: 12, lp: 2800, gate: 0.8, oct: 14, up: 0, seq: [
        '0 . . 0 . . 2 . 4 . . 4 . . 2 .',
        '5 . . 5 . . 4 . 2 . . 2 . . 4 .',
        '3 . . 3 . . 2 . 0 . . 0 . . 2 .',
        '4 . . 6 . . 7 - - . 6 . 4 . 2 .'] } }),
    // Mundo 10, ProGamer corrupto: electrónica de final de torneo
    boss9: mk({
      bpm: 150, tonic: 49, scale: 'min', prog: [0, 0, 5, 6], dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1800, att: 0.02 },
      bass: { wave: 'sawtooth', vol: 0.45, lp: 750, oct: 0, seq: '. r . r . r . r . r . r . r r r' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: '.x.x.x.x.x.x.x.x', o: '..............x.' },
      arp: { wave: 'square', vol: 0.08, lp: 3600, oct: 14, gate: 0.35, seq: '0 1 2 3 0 1 2 3 0 1 2 3 3 2 1 0' },
      lead: { wave: 'square', vol: 0.17, det: 8, lp: 3400, gate: 0.6, oct: 14, up: 0, seq: [
        '0 . 0 . 3 . 0 . 4 . 3 . 2 . 0 .',
        '0 . 0 . 3 . 0 . 6 . 5 . 4 . 2 .',
        '5 . 5 . 7 . 5 . 9 . 7 . 5 . 4 .',
        '6 . 6 . 8 . 6 . 10 - - . 9 . 8 .'] } }),
    // Mundo 11, LaDirectora corrupta: tráiler dramático en menor armónica
    boss10: mk({
      bpm: 92, tonic: 41, scale: 'hmin', prog: [0, 5, 3, 4], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 1000, att: 0.15 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 520, seq: 'r - - - . . r . r - - - . . o .' },
      drums: { k: 'x.......x.x.....', t: '....x.......x.xx', s: '............x...' },
      lead: { wave: 'sawtooth', vol: 0.2, det: 10, lp: 2400, gate: 0.95, oct: 7, up: 7, seq: [
        '4 - - - 3 - 4 - 6 - - - 4 - - -',
        '5 - - - 4 - 2 - 4 - - - 2 - - -',
        '3 - - - 2 - 3 - 5 - - - 3 - - -',
        '4 - - - 6 - 7 - 6 - - - 4 - - -'] } }),
    // Mundo 12, el Presidente de Phony: el sonido de arranque de una consola… en versión malvada
    boss11: mk({
      bpm: 144, tonic: 46, scale: 'phr', prog: [0, 1, 0, 5], seven: true, dv: 1, crash: true,
      pad: { wave: 'sawtooth', vol: 0.2, lp: 900, att: 0.06 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r r . r r . r . r r . r . r o .' },
      drums: { k: 'x.x.x.x.x.xxx.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'triangle', vol: 0.08, lp: 3000, oct: 14, gate: 0.4, seq: '3 2 1 0 3 2 1 0 3 2 1 0 2 1 0 1' },
      lead: { wave: 'sawtooth', vol: 0.21, det: 12, lp: 2700, gate: 0.85, oct: 7, up: 7, seq: [
        '0 . 1 . 0 . 4 - - . 3 . 1 . 0 .',
        '1 . 2 . 1 . 5 - - . 4 . 2 . 1 .',
        '0 . 1 . 3 . 4 - - . 6 . 7 - - .',
        '5 . 4 . 3 . 1 - - . 0 . 1 . 0 .'] } }),
    // jingles de final de partida (suenan una vez y vuelve el menú)
    win: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 3, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 2500, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x.x.xx' },
      lead: { wave: 'square', vol: 0.22, det: 6, lp: 4000, gate: 0.9, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - - . . 4 . 7 .',
        '3 . 5 . 7 . 10 - - - . . 7 . 10 .',
        '7 - - - 4 - 7 - 9 - - - 11 - - -'] } }),
    lose: mk({
      bpm: 76, tonic: 45, scale: 'min', prog: [0, 0], dv: 1, once: true, next: 'menu',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 600, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, oct: 0, seq: 'r - - - - - - - - - - - - - - -' },
      drums: { k: 'x...............' },
      lead: { wave: 'sawtooth', vol: 0.2, lp: 1200, gate: 0.95, oct: 7, up: 0, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - - - - -'] } }),
  };
  return T;
})();

;
// Fans of Rally · MÚSICA: canciones reaprovechadas de otros juegos del repo (las pidió así Pepins, 20-11-2026), copiadas aquí con otro
// nombre para que Rally no dependa de los archivos de esos juegos. Están escritas como partituras para el motor de la serie
// (core/js/serie/canciones.js explica el formato). De dónde sale cada una:
//   raTitulo   = rfTitulo de Rouflage (games/rouflage/js/comun/sonido/musica.js): el menú
//   raDesierto = rfRecta de Rouflage: el tramo del desierto
//   raMontana  = nvMision de Nova (games/nova/js/musica.js): el tramo de montaña
//   raGana / raPierde = win / lose de core, pero al acabar vuelven a raTitulo (los de core vuelven a «menu» y miran SAVE, que aquí no hay)
// El bosque usa «animales» y la contrarreloj «gamer», que ya están en core y no hace falta copiarlas.
'use strict';
(() => {
  const mk = d => { d.sc = SCALES[d.scale]; d.L = d.lead.seq.map(mseq); d.B = d.bass ? mseq(d.bass.seq) : []; d.A = d.arp ? d.arp.seq.split(' ') : null; return d; };
  Object.assign(TRACKS, {
    raTitulo: mk({
      bpm: 104, tonic: 50, scale: 'maj', prog: [0, 5, 3, 4], swing: 0.18, dv: 0.6,
      pad: { wave: 'triangle', vol: 0.26, lp: 1400, att: 0.2 },
      bass: { wave: 'sine', vol: 0.55, seq: 'r . . . f . . . r . . . o . f .' },
      drums: { k: 'x.......x.......', h: '..x...x...x...x.', o: '..............x.' },
      lead: { wave: 'sine', bell: true, vol: 0.34, gate: 0.8, min: 0.5, oct: 7, up: 0, seq: [
        '4 . . 2 . 4 . . 5 . 4 . 2 . . .',
        '2 . . 0 . 2 . . 4 . 2 . 0 . . .',
        '3 . . 1 . 3 . . 5 - - . 3 . . .',
        '4 . 5 . 6 . 5 . 4 - - . . . . .'] } }),
    raDesierto: mk({
      bpm: 122, tonic: 45, scale: 'min', prog: [0, 0, 3, 4], swing: 0.16, dv: 0.85,
      pad: { wave: 'sawtooth', vol: 0.12, lp: 900, att: 0.08 },
      bass: { wave: 'square', vol: 0.4, lp: 650, seq: 'r . r . r . f . o . o . r . f .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.06, lp: 2800, oct: 7, gate: 0.3, seq: '0 . 2 . 0 . 2 . 1 . 2 . 3 . 2 .' },
      lead: { wave: 'square', vol: 0.17, gate: 0.5, lp: 2600, oct: 7, up: 0, seq: [
        '4 5 - . . . 4 5 - . . . 0 . 1 .',
        '2 3 - . . . 2 3 - . . . 4 - - .',
        '5 - . 4 . 3 . 2 . 3 . 4 . . . .',
        '0 . . . 1 2 . . 3 - - . 2 . 0 .'] } }),
    raMontana: mk({
      bpm: 122, tonic: 43, scale: 'min', prog: [0, 0, 5, 3, 0, 0, 6, 4], dv: 0.9,
      pad: { wave: 'sawtooth', vol: 0.14, lp: 1100, att: 0.08 },
      bass: { wave: 'sawtooth', vol: 0.5, lp: 650, oct: 0, seq: 'r . r r . r . r r . r r . r o .' },
      drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      arp: { wave: 'square', vol: 0.07, lp: 3000, oct: 7, gate: 0.4, seq: '0 1 2 1 0 1 2 3 0 1 2 1 2 3 2 3' },
      lead: { wave: 'sawtooth', vol: 0.17, det: 8, lp: 2600, gate: 0.8, oct: 7, up: 7, seq: [
        '4 . . 2 . 4 . 5 . . 4 - . 2 . .',
        '5 . . 4 . 2 . 4 . . 2 - . 0 . .',
        '4 . . 5 . 7 . 5 . . 4 - . 2 . .',
        '3 . 4 . 2 . 4 . 0 - - . . . . .'] } }),
    raGana: mk({
      bpm: 132, tonic: 48, scale: 'maj', prog: [0, 3, 0], dv: 1, once: true, next: 'raTitulo',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 2500, att: 0.04 },
      bass: { wave: 'triangle', vol: 0.6, seq: 'r . . . . . . . r . . . . . . .' },
      drums: { k: 'x...x...x...x...', s: '..x...x...x.x.xx' },
      lead: { wave: 'square', vol: 0.22, det: 6, lp: 4000, gate: 0.9, oct: 7, up: 0, seq: [
        '0 . 2 . 4 . 7 - - - . . 4 . 7 .',
        '3 . 5 . 7 . 10 - - - . . 7 . 10 .',
        '7 - - - 4 - 7 - 9 - - - 11 - - -'] } }),
    raPierde: mk({
      bpm: 76, tonic: 45, scale: 'min', prog: [0, 0], dv: 1, once: true, next: 'raTitulo',
      pad: { wave: 'sawtooth', vol: 0.18, lp: 600, att: 0.2 },
      bass: { wave: 'triangle', vol: 0.6, oct: 0, seq: 'r - - - - - - - - - - - - - - -' },
      drums: { k: 'x...............' },
      lead: { wave: 'sawtooth', vol: 0.2, lp: 1200, gate: 0.95, oct: 7, up: 0, seq: [
        '4 - - - 3 - - - 2 - - - 1 - - -',
        '0 - - - - - - - - - - - - - - -'] } }),
  });
})();

;
// Fans Of · LONCHAS (lonchas apiladas; en inglés, sprite stacking) · pieza de core que NO va en COMUN: la carga solo quien la pide (en la lista `despues` de su NUCLEO.juego, /gestion y los visores; ADR 256). La técnica para cualquier juego: una cosa es un montón de hojas
// transparentes (cada una con la cosa entera pintada a su altura). Esta pieza hace tres cosas: puede dar LUZ a cada hoja (APAGADA: ensucia la imagen,
// mejor pintarla en los dibujos), PRECOCINA la pila ya girada y aplastada en una sola imagen por ángulo (así dibujarla
// cuesta 1 llamada en vez de una por hoja) y la PINTA en un lienzo pequeño. No sabe nada de ningún juego: recibe hojas, ángulo y cámara.
// Lo que solo quiere un juego va como OPCIÓN de `op`, con un valor por defecto que deja todo como estaba: `pasos` (ángulos por pila, 96), `contorno` (color
// de la raya de un píxel; sin él, ninguna), `exacto` (pintaHojaAHoja sin cuantizar el giro) y las de pintaPlana/quieta (pilas que no giran). Las usan Rally e Island.
'use strict';
const LONCHAS = (() => {
  const PASOS = 96;                                  // ángulos distintos que se precocinan por pila (3,75 grados cada uno)
  const MARGEN = 4;                                  // sitio de sobra para la sombra y el filo
  const cache = new WeakMap();                       // pila -> Map(clave -> sprite)
  const cuenta = { sprites: 0, llamadas: 0 };

  const lienzo = (an, la) => { const c = document.createElement('canvas'); c.width = an; c.height = la; return c; };
  const num = (n, d) => Math.round(n * d) / d;
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  // ---- 1. luz por altura: un velo oscuro abajo y uno claro arriba, a escalones (se ve a pixel art, no a degradado)
  function ilumina(pila, { abajo = 0.3, arriba = 0.1, niveles = 4 } = {}) {
    const n = pila.hojas.length;
    const hojas = pila.hojas.map((h, z) => {
      const t = n > 1 ? z / (n - 1) : 1, q = Math.round(t * (niveles - 1)) / (niveles - 1);
      const c = lienzo(h.width, h.height), g = c.getContext('2d');
      g.drawImage(h, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = `rgba(10,14,40,${num(abajo * (1 - q), 100)})`; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = `rgba(255,244,200,${num(arriba * q, 100)})`; g.fillRect(0, 0, c.width, c.height);
      return c;
    });
    return { ...pila, hojas };
  }

  // ---- 2. luz de filo: la luz viene de arriba a la izquierda y NO gira con la cosa. Aclara el contorno que mira a la luz y oscurece el otro.
  function filoDeLuz(cv) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h), d = img.data;
    const copia = new Uint8ClampedArray(d), lleno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && copia[(y * w + x) * 4 + 3] > 200;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!lleno(x, y)) continue;
      const i = (y * w + x) * 4, luz = !lleno(x - 1, y) || !lleno(x, y - 1), sombra = !lleno(x + 1, y) || !lleno(x, y + 1);
      if (luz === sombra) continue;
      for (let k = 0; k < 3; k++) d[i + k] = luz ? d[i + k] + (255 - d[i + k]) * 0.2 : d[i + k] * 0.76;
    }
    g.putImageData(img, 0, 0);
  }

  // ---- 2b. contorno: una raya de un píxel del color dado alrededor de lo pintado (los píxeles vacíos que tocan, en cruz, uno pintado)
  function contorna(cv, color) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d'), img = g.getImageData(0, 0, w, h), d = img.data, [r, v, a] = hex(color);
    const lleno = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) lleno[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (lleno[i] || !((x > 0 && lleno[i - 1]) || (x < w - 1 && lleno[i + 1]) || (y > 0 && lleno[i - w]) || (y < h - 1 && lleno[i + w]))) continue;
      d[i * 4] = r; d[i * 4 + 1] = v; d[i * 4 + 2] = a; d[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }

  // ---- 3. el sprite: la pila entera, girada y aplastada, en una imagen. Pixel por pixel igual que dibujar hoja a hoja.
  function cocina(pila, paso, op) {
    const { K, alto, borde, sombra: alfaSombra, contorno } = op, giro = paso * 2 * Math.PI / (op.pasos || PASOS), n = pila.hojas.length;
    const diag = Math.ceil(Math.hypot(pila.an, pila.la)) + MARGEN, mitad = Math.ceil(diag * K / 2) + 1;
    const W = diag + MARGEN, H = mitad * 2 + n * alto + MARGEN, cx = W >> 1, cy = H - mitad - 1;
    const pilaCv = lienzo(W, H), g = pilaCv.getContext('2d');
    g.imageSmoothingEnabled = false;
    pila.hojas.forEach((h, z) => { g.save(); g.translate(cx, cy - z * alto); g.scale(1, K); g.rotate(giro); g.drawImage(h, -pila.an / 2, -pila.la / 2); g.restore(); });
    if (borde) filoDeLuz(pilaCv);
    if (contorno) contorna(pilaCv, contorno);
    const cv = lienzo(W, H), s = cv.getContext('2d');
    s.imageSmoothingEnabled = false;
    if (alfaSombra > 0) { s.save(); s.globalAlpha = alfaSombra; s.translate(cx + 2, cy + 1); s.scale(1, K); s.rotate(giro); s.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); s.restore(); }
    s.drawImage(pilaCv, 0, 0);
    cuenta.sprites++;
    return { cv, cx, cy };
  }
  const pasoDe = (giro, pasos = PASOS) => ((Math.round(giro / (2 * Math.PI) * pasos) % pasos) + pasos) % pasos;
  function sprite(pila, giro, op) {
    if (!cache.has(pila)) cache.set(pila, new Map());
    const m = cache.get(pila), paso = pasoDe(giro, op.pasos), clave = `${paso}|${op.K}|${op.alto}|${op.borde ? 1 : 0}|${op.sombra}|${op.pasos || PASOS}|${op.contorno || ''}`;
    if (!m.has(clave)) m.set(clave, cocina(pila, paso, op));
    return m.get(clave);
  }

  // ---- 4. pintar. op = { K (lo que aplasta la cámara), alto (lo que sube cada hoja), borde (luz de filo: apagada si no se pide), sombra (opacidad) }
  // La luz (ilumina y borde) viene APAGADA: cada juego la enciende solo si la quiere (Pepins, 21-11-2026: con luz se veía con ruido).
  function pinta(b, pila, x, y, giro, op, alfa = 1) {
    const s = sprite(pila, giro, op);
    if (alfa !== 1) b.globalAlpha = alfa;
    b.drawImage(s.cv, Math.round(x) - s.cx, Math.round(y) - s.cy);
    if (alfa !== 1) b.globalAlpha = 1;
    cuenta.llamadas++;
  }
  // la manera de siempre (una llamada por hoja), solo para comparar: tiene que salir igual que pinta() cuando no hay filo de luz
  function pintaHojaAHoja(b, pila, x, y, giro, op, alfa = 1) {
    const g = op.exacto ? giro : pasoDe(giro, op.pasos) * 2 * Math.PI / (op.pasos || PASOS);
    if (op.sombra > 0) { b.save(); b.globalAlpha = op.sombra * alfa; b.translate(x + 2, y + 1); b.scale(1, op.K); b.rotate(g); b.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); b.restore(); cuenta.llamadas++; }
    pila.hojas.forEach((h, z) => { b.save(); b.globalAlpha = alfa; b.translate(x, y - z * op.alto); b.scale(1, op.K); b.rotate(g); b.drawImage(h, -pila.an / 2, -pila.la / 2); b.restore(); cuenta.llamadas++; });
  }
  // pila que NO gira (los adornos de un juego, ya aplastados por la cámara): sombra a (dx, dy) y cada hoja `alto` más arriba. op = { alto, sombra, dx, dy }
  function pintaPlana(b, pila, x, y, op) {
    const x0 = x - (pila.an >> 1), y0 = y - (pila.la >> 1), { alto = 1, sombra = 0, dx = 3, dy = 2 } = op;
    if (sombra > 0) { b.globalAlpha = sombra; b.drawImage(pila.sombra, x0 + dx, y0 + dy); b.globalAlpha = 1; cuenta.llamadas++; }
    pila.hojas.forEach((h, z) => { b.drawImage(h, x0, y0 - z * alto); cuenta.llamadas++; });
  }
  // pila quieta (el escenario de un juego): cada hoja aplastada a K y subida `alto`, sin girar, en una sola imagen. op = { K, alto (1), contorno (color o nada) }
  // Da { cv, m } con m = el margen del contorno (0 sin él): la hoja de abajo queda en (m, m + (n - 1) * alto) del lienzo.
  function quieta(pila, op) {
    const { K, alto = 1, contorno } = op, n = pila.hojas.length, dk = Math.round(pila.la * K), m = contorno ? 1 : 0;
    const cv = lienzo(pila.an + 2 * m, (n - 1) * alto + 1 + dk + 2 * m), g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    pila.hojas.forEach((h, i) => g.drawImage(h, 0, 0, pila.an, pila.la, m, m + (n - 1 - i) * alto, pila.an, dk));
    if (contorno) contorna(cv, contorno);
    return { cv, m };
  }
  // las hojas separadas, para "ver lonchas": cada una con su marco, cada vez más arriba
  function pintaAbierta(b, pila, x, y, giro, op, sep, fuerza) {
    if (op.sombra > 0) { b.save(); b.globalAlpha = op.sombra * (1 - fuerza); b.translate(x + 2, y + 1); b.scale(1, op.K); b.rotate(giro); b.drawImage(pila.sombra, -pila.an / 2, -pila.la / 2); b.restore(); }
    pila.hojas.forEach((h, z) => {
      const yz = Math.round(y - z * op.alto * sep);
      b.save(); b.translate(x, yz); b.scale(1, op.K); b.rotate(giro);
      if (fuerza > 0.02) { b.fillStyle = `rgba(255,240,220,${0.035 * fuerza})`; b.fillRect(-pila.an / 2 - 5, -pila.la / 2 - 5, pila.an + 10, pila.la + 10); b.strokeStyle = `rgba(255,170,90,${0.75 * fuerza})`; b.lineWidth = 0.8; b.strokeRect(-pila.an / 2 - 5, -pila.la / 2 - 5, pila.an + 10, pila.la + 10); }
      b.drawImage(h, -pila.an / 2, -pila.la / 2); b.restore();
    });
  }
  // precocina todos los ángulos de una pila (para hacerlo al cargar y no en mitad de la partida)
  function precalienta(pila, op) { const pasos = op.pasos || PASOS; for (let p = 0; p < pasos; p++) sprite(pila, p * 2 * Math.PI / pasos, op); }
  const reiniciaCuenta = () => { cuenta.llamadas = 0; };
  return { PASOS, ilumina, contorna, pinta, pintaHojaAHoja, pintaPlana, quieta, pintaAbierta, precalienta, cuenta, reiniciaCuenta, sprite };
})();
if (typeof module !== 'undefined') module.exports = LONCHAS;   // en node (tests/core/lonchas.test.mjs)

;
// Fans of Rally · adaptador · ALMACÉN LOCAL: los récords (piloto elegido, mejores vueltas con su fantasma y mejor campeonato) en el
// localStorage de este móvil, con la clave de AJUSTES.guardado (`for-rally-v1`). Un solo JSON. Sin almacenamiento (modo privado) o con
// el JSON roto se juega igual, sin guardar.
'use strict';
RA.creaAlmacenLocal = (clave, almacenamiento) => ({
  carga() {
    try { return JSON.parse(almacenamiento.getItem(clave)) || null; } catch (e) { return null; }   // sin almacenamiento o JSON roto: se empieza de cero
  },
  guarda(json) {
    try { almacenamiento.setItem(clave, JSON.stringify(json)); return true; } catch (e) { return false; }   // sin almacenamiento: se juega igual, sin guardar
  },
});

;
// Fans of Rally · adaptador · HOJAS: la técnica de las lonchas apiladas (tarea #275). Cada cosa del mundo (coches, árboles, rocas,
// cactus, arcos de control) es un montón de hojas transparentes; en cada hoja está la cosa entera pintada a esa altura, como la ve
// alguien desde arriba. Apiladas muy juntas forman el volumen. Aquí se pintan una vez al arrancar, píxel a píxel y sin bordes de
// cubito (lo eligió Pepins sobre el primer boceto): luego vista.js solo las coloca. Devuelve { hojas: [canvas], an, la } por cosa.
'use strict';
RA.Hojas = (() => {
  // un número de 0 a 1 que depende solo de (x, y, z, s): grano fijo, igual en cada partida
  const ruido = (x, y, z, s = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.3) * 43758.5453; return n - Math.floor(n); };
  function pintaHoja(an, la, color) {
    const cv = document.createElement('canvas'); cv.width = an; cv.height = la;
    const g = cv.getContext('2d');
    for (let y = 0; y < la; y++) for (let x = 0; x < an; x++) { const c = color(x, y); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } }
    return cv;
  }
  function pila(an, la, alto, pinta) {
    const hojas = [];
    for (let z = 0; z < alto; z++) hojas.push(pintaHoja(an, la, (x, y) => pinta(z, x, y)));
    const sombra = document.createElement('canvas'); sombra.width = an; sombra.height = la;
    const gs = sombra.getContext('2d');
    hojas.forEach(h => gs.drawImage(h, 0, 0));
    gs.globalCompositeOperation = 'source-in'; gs.fillStyle = '#000'; gs.fillRect(0, 0, an, la);
    return { hojas, sombra, an, la };
  }
  const enRedondo = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x, cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.5;
  };
  const filo = (x, y, s) => !enRedondo(x - 1, y, ...s) || !enRedondo(x + 1, y, ...s) || !enRedondo(x, y - 1, ...s) || !enRedondo(x, y + 1, ...s);

  // ---------------- el coche de rally (24 x 46, 14 hojas), con los colores de su piloto
  const AN = 24, LA = 46, ALTO = 14;
  const FIJOS = { rueda: '#16161c', ruedaT: '#26262e', llanta: '#8c96a4', buje: '#d0d6e0', bajos: '#0d1532', cristal: '#1e2438', reflejo: '#5f80b4',
    faro: '#fff6c0', faroO: '#ffcf3a', piloto: '#ff3242', rejilla: '#0a0d15', toma: '#0b0f1e', barra: '#ffd23f' };
  const RAYA = x => (x >= 9 && x <= 10) || (x >= 13 && x <= 14);
  const RUEDAS = [[0, 7, 3, 14], [20, 7, 23, 14], [0, 32, 3, 39], [20, 32, 23, 39]];
  const CARRO = { 3: [1, 1, 22, 44, 4], 4: [1, 1, 22, 44, 4], 5: [1, 1, 22, 44, 4], 6: [1, 1, 22, 44, 5], 7: [1, 2, 22, 44, 5], 8: [1, 3, 22, 44, 5], 9: [2, 5, 21, 43, 5] };
  const CABINA = { 10: [3, 13, 20, 33, 3], 11: [4, 14, 19, 32, 3], 12: [4, 15, 19, 31, 3], 13: [5, 16, 18, 30, 3] };
  // ayudas para leer las formas sin ristras de comparaciones
  const entre = (v, a, b) => v >= a && v <= b;
  const caja = (x, y, x0, y0, x1, y1) => entre(x, x0, x1) && entre(y, y0, y1);
  const uno = (v, ...lista) => lista.includes(v);
  const conRaya = (x, rim, C, resto) => (RAYA(x) ? (rim ? C.rayaS : C.raya) : rim ? C.borde : resto);
  // la cara de fuera de una rueda: llanta, y en su centro el buje
  function llanta(z, y, y0, y1) {
    if (!entre(z, 1, 4) || !entre(y, y0 + 2, y1 - 2)) return null;
    return entre(z, 2, 3) && entre(y, y0 + 3, y1 - 3) ? FIJOS.buje : FIJOS.llanta;
  }
  function ruedas(z, x, y) {
    if (z > 5) return null;
    for (const [x0, y0, x1, y1] of RUEDAS) {
      if (!caja(x, y, x0, y0, x1, y1)) continue;
      const cara = uno(x, 0, 23) ? llanta(z, y, y0, y1) : null;
      return cara || (z === 5 ? FIJOS.ruedaT : FIJOS.rueda);
    }
    return null;
  }
  function luces(z, x, y, s) {
    const [x0, y0, x1, y1] = s, frente = y <= y0 + 1, cola = y >= y1 - 1, esquina = x <= x0 + 5 || x >= x1 - 5;
    if (frente && esquina && entre(z, 5, 7)) return uno(x, x0 + 2, x1 - 2) ? FIJOS.faroO : FIJOS.faro;
    if (frente && z <= 5 && entre(x, 8, 15)) return FIJOS.rejilla;
    return cola && esquina && entre(z, 6, 7) ? FIJOS.piloto : null;
  }
  const enPasoDeRueda = (x, y) => RUEDAS.some(([a, b, c, d]) => caja(x, y, a - 1, b - 1, c + 1, d + 1));
  // tomas de aire de los lados y del capó, y la barra de faros de rally
  function detalles(z, x, y, x0, x1) {
    if (uno(x, x0, x1) && entre(z, 6, 7) && entre(y, 19, 25)) return FIJOS.toma;
    if (z !== 9) return null;
    if (entre(y, 8, 10) && uno(x, 6, 7, 16, 17)) return FIJOS.toma;
    return entre(y, 6, 7) && entre(x, 4, 19) && !RAYA(x) ? FIJOS.barra : null;
  }
  function carro(z, x, y, C) {
    const s = CARRO[z];
    if (!s || !enRedondo(x, y, ...s)) return null;
    if (z <= 4 && enPasoDeRueda(x, y)) return null;
    const [x0, , x1] = s;
    return luces(z, x, y, s) || detalles(z, x, y, x0, x1) || conRaya(x, filo(x, y, s), C, uno(x, x0 + 1, x1 - 1) ? C.medio : C.base);
  }
  // el aro de cristales de la cabina: montantes, reflejos y cristal
  function cristales(x, y, x0, y0, x1, y1, C) {
    const alLado = x <= x0 + 1 || x >= x1 - 1, alFrente = y <= y0 + 1 || y >= y1 - 1;
    if ((alLado && alFrente) || entre(y, y0 + 8, y0 + 9)) return C.medio;   // montantes
    const reflejo = (y <= y0 + 1 && entre(x, x0 + 3, x0 + 6)) || (x <= x0 + 1 && entre(y, y0 + 3, y0 + 5));
    return reflejo ? FIJOS.reflejo : FIJOS.cristal;
  }
  function cabina(z, x, y, C) {
    const s = CABINA[z];
    if (!s || !enRedondo(x, y, ...s)) return null;
    const [x0, y0, x1, y1] = s;
    if (z === 13) return conRaya(x, filo(x, y, s), C, C.techo);
    if (caja(x, y, x0 + 2, y0 + 2, x1 - 2, y1 - 2)) return RAYA(x) ? C.raya : C.base;
    return cristales(x, y, x0, y0, x1, y1, C);
  }
  function aleron(z, x, y, C) {
    if (entre(z, 10, 11) && entre(y, 41, 42) && uno(x, 5, 6, 17, 18)) return C.borde;   // patas del alerón
    if (!entre(z, 12, 13) || !enRedondo(x, y, 1, 39, 22, 43, 1)) return null;
    return conRaya(x, uno(y, 39, 43) || uno(x, 1, 22), C, C.base);
  }
  function extras(z, x, y, C) {
    if (entre(z, 1, 3) && enRedondo(x, y, 3, 2, 20, 43, 3)) return FIJOS.bajos;
    if (z === 10 && entre(y, 14, 15) && !entre(x, 3, 20)) return C.medio;   // retrovisores
    return aleron(z, x, y, C);
  }
  const coche = C => pila(AN, LA, ALTO, (z, x, y) => ruedas(z, x, y) || carro(z, x, y, C) || cabina(z, x, y, C) || extras(z, x, y, C));

  // ---------------- los adornos del paisaje: troncos y copas redondas, hechos por perfiles de radio según la altura
  // disco(x, y, centro, radio): dentro, en el filo o fuera; con la luz arriba a la izquierda
  function disco(x, y, c, r) {
    const d = Math.hypot(x - c, y - c);
    if (d > r + 0.35) return null;
    return { filo: d > r - 1.1, luz: (x - c) + (y - c) < -r * 0.45, sombra: (x - c) + (y - c) > r * 0.5 };
  }
  function copa(z, x, y, c, r, pal, s) {
    const d = disco(x, y, c, r);
    if (!d) return null;
    const n = ruido(x, y, z, s);
    if (d.luz && n > 0.35) return pal[2];
    if (d.sombra || (d.filo && n > 0.5)) return pal[0];
    return n > 0.82 ? pal[2] : pal[1];
  }
  function arbol(s) {
    const T = 26, c = 13, hojas = ['#1f5a24', '#2f7d32', '#58a844'], tronco = ['#4a3018', '#6c4628'];
    return pila(27, 27, 26, (z, x, y) => {
      if (z >= 8) { const r = 12 * Math.sin(Math.PI * (z - 6) / (T - 5)) + 1; return copa(z, x, y, c, Math.min(12.5, r), hojas, s); }
      const d = disco(x, y, c, z < 2 ? 3 : 2);
      return d ? (d.luz ? tronco[1] : tronco[0]) : null;
    });
  }
  function pino(s, nevado) {
    const c = 10, verdes = ['#123d2a', '#1d5c3c', '#2f7d50'], nieve = '#f4f8ff';
    return pila(21, 21, 30, (z, x, y) => {
      if (z < 4) { const d = disco(x, y, c, 2); return d ? '#4a3018' : null; }
      const piso = (z - 4) % 9, r = (10 - Math.floor((z - 4) / 9) * 2.6) * (1 - piso / 11);
      const col = copa(z, x, y, c, r, verdes, s);
      if (col && nevado && piso >= 5 && ruido(x, y, z, s + 3) > 0.35) return nieve;
      return col;
    });
  }
  function roca(s, pal) {
    return pila(22, 18, 9, (z, x, y) => {
      const r = 9.5 * Math.sqrt(1 - z / 9.5), d = Math.hypot((x - 11) * 0.85, y - 9) + ruido(Math.round(x / 3), Math.round(y / 3), 0, s) * 2.2;
      if (d > r) return null;
      const n = ruido(x, y, z, s);
      if (z >= 7 && pal[3]) return n > 0.25 ? pal[3] : pal[2];
      if (d > r - 1.2) return pal[0];
      return (x + y < 18 && n > 0.3) ? pal[2] : pal[1];
    });
  }
  function cactus(s) {
    const verde = ['#1f6b34', '#2f9045', '#5cc36a'];
    const brazos = [[4, 9, 13, 18], [17, 12, 15, 21]];   // [x, desde z, hasta z, ...]
    // el brazo: un codo a la altura z0 que une con el tronco, y de ahí sube hasta z1
    function brazo(z, x, y, [bx, z0, z1]) {
      const codo = bx < 11 ? entre(x, bx, 11) : entre(x, 11, bx);
      if (z === z0 && entre(y, 3, 5) && codo && bx !== 11) return verde[1];
      const d = z > z0 && z <= z1 ? disco(x - bx + 4, y, 4, 2) : null;
      return d ? (d.filo ? verde[0] : verde[2]) : null;
    }
    return pila(22, 9, 26, (z, x, y) => {
      const tronco = disco(x - 7, y, 4, 3);
      if (z < 24 && tronco) return tronco.filo ? verde[0] : (x === 11 ? verde[2] : verde[1]);
      for (const b of brazos) { const c = brazo(z, x, y, b); if (c) return c; }
      return z === 24 && disco(x - 7, y, 4, 2) ? '#ff6fb1' : null;   // una flor arriba
    });
  }
  function palmera(s) {
    const tronco = ['#7a5230', '#9a6a3e'], hojas = ['#1f6b34', '#3a9a4a', '#6cc85a'];
    return pila(33, 33, 30, (z, x, y) => {
      const cx = 16 + Math.round(z * 0.12), cy = 16;
      if (z < 26) { const d = disco(x - cx + 2, y - cy + 2, 2, 2); return d ? (z % 3 === 0 ? tronco[0] : tronco[1]) : null; }
      const dx = x - cx, dy = y - cy, ang = Math.atan2(dy, dx), dist = Math.hypot(dx, dy), caida = (z - 26) * 2.6;
      const brazo = Math.abs(((ang * 7 / (2 * Math.PI)) % 1 + 1) % 1 - 0.5) < 0.16 + 0.04 * Math.sin(dist);
      if (!brazo || dist > 15 || dist < caida) return dist < 2.5 && z === 26 ? '#5a3a1e' : null;
      return hojas[dist > 11 ? 0 : ruido(x, y, z, s) > 0.6 ? 2 : 1];
    });
  }
  function tronco(s) {
    return pila(26, 10, 7, (z, x, y) => {
      const r = 3.6 * Math.sqrt(Math.max(0, 1 - ((z - 3) / 3.6) ** 2));
      if (Math.abs(y - 5) > r || x < 1 || x > 24) return null;
      if (x === 1 || x === 24) return '#c9a26a';
      return ruido(x, y, z, s) > 0.7 ? '#4a3018' : '#6c4628';
    });
  }
  // el arco de un control de tiempo (o la meta, a cuadros)
  function arco(meta, ancho) {
    const an = Math.round(ancho + 16), mitad = an / 2;
    return pila(an, 6, 26, (z, x, y) => {
      const poste = x <= 3 || x >= an - 4;
      if (z < 20) return poste && y >= 1 && y <= 4 ? (z % 4 < 2 ? '#ff8a1f' : '#f2f5ff') : null;
      if (y < 1 || y > 4 || z > 24) return null;
      if (meta) return (Math.floor(x / 3) + Math.floor(z / 2)) % 2 ? '#10141c' : '#f2f5ff';
      return Math.abs(x - mitad) < 10 && z >= 21 && z <= 23 ? '#ffd23f' : '#ff8a1f';
    });
  }
  const ROCAS = { roca: ['#8a5a2b', '#b9783e', '#d9a066'], rocaNieve: ['#4d5566', '#6c7688', '#8e98aa', '#f4f8ff'] };
  // los adornos de un tramo, cuatro de cada clase (con grano distinto) para que no se repitan
  function adornos(nombres) {
    const fabrica = { arbol, pino: s => pino(s, false), pinoNevado: s => pino(s, true), cactus, palmera, tronco,
      roca: s => roca(s, ROCAS.roca), rocaNieve: s => roca(s, ROCAS.rocaNieve) };
    const out = {};
    for (const n of new Set(nombres)) out[n] = [1, 2, 3, 4].map(s => fabrica[n](s));
    return out;
  }
  return { coche, adornos, arco, ALTO_COCHE: ALTO, AN_COCHE: AN, LA_COCHE: LA };
})();

;
// Fans of Rally · adaptador · SUELO: pinta una vez el suelo de un tramo (lo de fuera, el arcén y la carretera con el color de cada
// suelo) ya aplastado por la cámara inclinada: cada píxel de este lienzo es un píxel de la pantalla, así que se ve nítido al moverse.
// Después pasa cada píxel al color más cercano de su paleta (sin bordes difuminados) y le echa grano. Las marcas de las ruedas
// se pintan encima durante la carrera con marca().
'use strict';
RA.Suelo = (() => {
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function trazo(g, pista, desde, hasta) {
    g.beginPath();
    for (let k = desde; k <= hasta; k++) { const i = k % pista.n; if (k === desde) g.moveTo(pista.x[i], pista.y[i]); else g.lineTo(pista.x[i], pista.y[i]); }
  }
  // trozos seguidos con el mismo suelo: [desde, hasta, suelo]
  function trozos(pista) {
    const out = [];
    let desde = 0;
    for (let i = 1; i <= pista.n; i++) if (i === pista.n || pista.suelo[i] !== pista.suelo[desde]) { out.push([desde, i, pista.suelo[desde]]); desde = i; }
    return out;
  }
  function dibujaCarretera(g, pista, paisaje) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    trazo(g, pista, 0, pista.n); g.closePath(); g.lineWidth = pista.ancho + 14; g.strokeStyle = paisaje.borde; g.stroke();
    for (const [a, b, suelo] of trozos(pista)) { trazo(g, pista, a, b + 1); g.lineWidth = pista.ancho; g.strokeStyle = RA.COLOR_SUELO[suelo][0]; g.stroke(); }
  }
  function lineaDeMeta(g, pista) {
    const a = pista.ang[0] + Math.PI / 2, mitad = pista.ancho / 2;
    for (let k = -mitad; k < mitad; k += 4) for (let f = 0; f < 2; f++) {
      g.fillStyle = (Math.floor((k + mitad) / 4) + f) % 2 ? '#10141c' : '#f2f5ff';
      const x = pista.x[0] + Math.cos(a) * k + Math.cos(pista.ang[0]) * f * 4, y = pista.y[0] + Math.sin(a) * k + Math.sin(pista.ang[0]) * f * 4;
      g.fillRect(x - 2, y - 2, 4, 4);
    }
  }
  // cada color base y sus dos variantes para el grano: [base, claro, oscuro]
  function paleta(paisaje) {
    const p = [[paisaje.fuera, paisaje.fuera3, paisaje.fuera2, 0.16], [paisaje.borde, paisaje.borde, paisaje.fuera2, 0.1], ['#10141c', '#10141c', '#10141c', 0], ['#f2f5ff', '#f2f5ff', '#f2f5ff', 0]];
    for (const s of Object.values(RA.COLOR_SUELO)) p.push([s[0], s[1], s[2], 0.09]);
    return p.map(([b, c, o, grano]) => ({ b: rgb(b), c: rgb(c), o: rgb(o), grano }));
  }
  function cercano(pal, r, g, b) {
    let mejor = pal[0], dm = Infinity;
    for (const c of pal) { const d = (r - c.b[0]) ** 2 + (g - c.b[1]) ** 2 + (b - c.b[2]) ** 2; if (d < dm) { dm = d; mejor = c; } }
    return mejor;
  }
  function limpia(g, an, al, paisaje) {
    const img = g.getImageData(0, 0, an, al), d = img.data, pal = paleta(paisaje), dado = RA.Paisaje.azar(99);
    for (let i = 0; i < d.length; i += 4) {
      const c = cercano(pal, d[i], d[i + 1], d[i + 2]), n = dado(), col = n < c.grano ? c.c : n < c.grano * 2 ? c.o : c.b;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  // pista y tramo del dominio; limites [x0, y0, x1, y1]; K: lo que aplasta la cámara
  function crea(pista, tramo, limites, K) {
    const [x0, y0, x1, y1] = limites, an = Math.ceil(x1 - x0), al = Math.ceil((y1 - y0) * K);
    const cv = document.createElement('canvas'); cv.width = an; cv.height = al;
    const g = cv.getContext('2d');
    g.fillStyle = tramo.paisaje.fuera; g.fillRect(0, 0, an, al);
    g.setTransform(1, 0, 0, K, -x0, -y0 * K);
    dibujaCarretera(g, pista, tramo.paisaje);
    lineaDeMeta(g, pista);
    g.setTransform(1, 0, 0, 1, 0, 0);
    limpia(g, an, al, tramo.paisaje);
    return { cv, g, x0, y0, K };
  }
  // una marca de rueda (derrape) en el punto del mundo (x, y)
  function marca(s, x, y, color) { s.g.fillStyle = color; s.g.fillRect(Math.round(x - s.x0), Math.round((y - s.y0) * s.K), 1, 1); }
  return { crea, marca };
})();

;
// Fans of Rally · adaptador · VISTA: la cámara inclinada y el dibujo de cada imagen. Pinta en un lienzo pequeño (píxeles de juego) y lo
// amplía a la pantalla con un número entero de veces y a su tamaño exacto en píxeles del móvil: así cada píxel se ve nítido, sin
// difuminar. El suelo ya viene aplastado (suelo.js); encima van, de arriba abajo, los adornos, los arcos, los coches y el fantasma,
// cada uno como su pila de hojas (hojas.js), más el polvo, el barro y la nieve que levantan las ruedas. Las pilas las pinta LONCHAS (core, ADR 256): hoja a
// hoja y con el giro exacto (los coches giran sin escalones), y las pilas quietas con pintaPlana.
'use strict';
RA.creaVista = lienzo => {
  const K = 0.72, ALTO = 1;                        // lo que aplasta la cámara y lo que sube cada hoja
  const ctx = lienzo.getContext('2d'), buf = document.createElement('canvas'), b = buf.getContext('2d');
  let esc = 3, cam = null, mundo = null, particulas = [], temblor = 0;
  const cacheCoches = new Map();

  function ajusta() {
    const dpr = window.devicePixelRatio || 1, w = Math.round(lienzo.parentElement.clientWidth * dpr), h = Math.round(lienzo.parentElement.clientHeight * dpr);
    esc = Math.max(2, Math.round(Math.min(w, h) / 190));
    buf.width = Math.floor(w / esc); buf.height = Math.floor(h / esc);
    lienzo.width = buf.width * esc; lienzo.height = buf.height * esc;
    lienzo.style.width = lienzo.width / dpr + 'px'; lienzo.style.height = lienzo.height / dpr + 'px';   // tamaño exacto: nada de reescalar
  }
  // una pila de hojas sin girar, aplastada una sola vez (los adornos no giran)
  function aplasta(p) {
    const la = Math.max(1, Math.round(p.la * K));
    const una = h => { const c = document.createElement('canvas'); c.width = p.an; c.height = la; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(h, 0, 0, p.an, la); return c; };
    return { hojas: p.hojas.map(una), sombra: una(p.sombra), an: p.an, la };
  }
  const cocheDe = colores => { if (!cacheCoches.has(colores)) cacheCoches.set(colores, RA.Hojas.coche(colores)); return cacheCoches.get(colores); };

  // cosas: lo que reparte RA.Paisaje (la sesión lo calcula una vez por tramo)
  function prepara(pista, tramo, cosas) {
    const limites = RA.Paisaje.limites(pista, 420);
    const sprites = RA.Hojas.adornos(tramo.adornos), planos = {};
    for (const [n, l] of Object.entries(sprites)) planos[n] = l.map(aplasta);
    const arcos = { meta: RA.Hojas.arco(true, pista.ancho), control: RA.Hojas.arco(false, pista.ancho) };
    mundo = { pista, tramo, suelo: RA.Suelo.crea(pista, tramo, limites, K), planos, arcos, cosas };
    cam = null; particulas = [];
  }

  // ---- dónde cae en la pantalla un punto del mundo
  const enPantalla = (x, y) => [Math.round(x - cam.x0), Math.round(y * K - cam.y0)];
  function mueveCamara(c, dt) {
    const tx = c.x + c.vx * 0.45, ty = c.y + c.vy * 0.45;
    if (!cam) cam = { x: tx, y: ty };
    const k = Math.min(1, dt * 4);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    temblor = Math.max(0, temblor - dt * 12);
    const t = () => Math.round((Math.random() - 0.5) * 2 * temblor);
    cam.x0 = Math.round(cam.x - buf.width / 2) + t(); cam.y0 = Math.round(cam.y * K - buf.height * 0.56) + t();
  }
  // un golpe fuerte sacude la cámara (fuerza en píxeles de juego)
  function sacude(fuerza) { temblor = Math.max(temblor, fuerza); }

  // ---- pilas: girada (coches y arcos) o ya aplastada (adornos). Cámara de Rally para LONCHAS: sin cuantizar el giro
  const CAMARA = { K, alto: ALTO, sombra: 0.33, exacto: true }, SIN_SOMBRA = { ...CAMARA, sombra: 0 }, PLANA = { alto: ALTO, sombra: 0.2, dx: 3, dy: 2 };
  const pilaGirada = (p, x, y, giro, alfa = 1, sombra = true) => LONCHAS.pintaHojaAHoja(b, p, x, y, giro, sombra ? CAMARA : SIN_SOMBRA, alfa);
  const pilaPlana = (p, x, y) => LONCHAS.pintaPlana(b, p, x, y, PLANA);

  // ---- polvo, barro y nieve
  const COLOR_POLVO = { tierra: ['#d9a066', '#c08048'], barro: ['#5a3a1e', '#7f5a37'], nieve: ['#ffffff', '#dfe9f5'], fuera: null, asfalto: ['#9a9aa4', '#c8c8d0'] };
  const COLOR_MARCA = { asfalto: '#1c1c22', tierra: '#8a5528', barro: '#3c2814', nieve: '#a8b8cc' };
  function levanta(c, suelo, dt) {
    const v = Math.hypot(c.coche.vx, c.coche.vy), base = suelo === 'fuera' ? 'tierra' : suelo;
    const cols = COLOR_POLVO[mundo.tramo.id === 'montana' && suelo === 'fuera' ? 'nieve' : base];
    const fuerza = (suelo === 'asfalto' ? c.coche.derrape * 2 : 0.5 + c.coche.derrape) * Math.min(1, v / 120);
    if (!cols || Math.random() > fuerza * dt * 30) return;
    const atras = c.coche.ang + Math.PI, lado = (Math.random() - 0.5) * 18;
    particulas.push({ x: c.coche.x + Math.cos(atras) * 20 + Math.cos(atras + Math.PI / 2) * lado, y: c.coche.y + Math.sin(atras) * 20 + Math.sin(atras + Math.PI / 2) * lado,
      z: 1, vx: -c.coche.vx * 0.15 + (Math.random() - 0.5) * 20, vy: -c.coche.vy * 0.15 + (Math.random() - 0.5) * 20, vz: 12 + Math.random() * 18, vida: 0.7 + Math.random() * 0.5,
      color: cols[Math.random() < 0.5 ? 0 : 1], t: Math.random() < 0.3 ? 2 : 1 });
  }
  function marcas(c, suelo) {
    if (c.coche.derrape < 0.22 || Math.hypot(c.coche.vx, c.coche.vy) < 60) return;
    const color = COLOR_MARCA[suelo] || mundo.tramo.paisaje.fuera2;
    for (const lado of [-9, 9]) {
      const a = c.coche.ang, x = c.coche.x - Math.cos(a) * 14 + Math.cos(a + Math.PI / 2) * lado, y = c.coche.y - Math.sin(a) * 14 + Math.sin(a + Math.PI / 2) * lado;
      RA.Suelo.marca(mundo.suelo, x, y, color);
    }
  }
  function mueveParticulas(dt) {
    for (const p of particulas) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 30 * dt; p.vida -= dt; }
    particulas = particulas.filter(p => p.vida > 0 && p.z >= 0).slice(-260);
  }

  // ---- todo lo que se ve, ordenado de arriba abajo
  function visibles(carrera, fantasma, colores) {
    const out = [], margen = 60;
    const dentro = (x, y) => { const [sx, sy] = enPantalla(x, y); return sx > -margen && sx < buf.width + margen && sy > -margen && sy < buf.height + margen * 2; };
    for (const c of mundo.cosas) if (dentro(c.x, c.y)) out.push({ y: c.y, dibuja: () => dibujaCosa(c) });
    for (const c of carrera.coches) if (dentro(c.coche.x, c.coche.y)) out.push({ y: c.coche.y, dibuja: () => dibujaCoche(c.coche, colores(c), 1) });
    if (fantasma && dentro(fantasma.x, fantasma.y)) out.push({ y: fantasma.y, dibuja: () => dibujaCoche(fantasma, colores(carrera.jugador), 0.42) });
    return out.sort((a, b2) => a.y - b2.y);
  }
  function dibujaCosa(c) {
    const [sx, sy] = enPantalla(c.x, c.y);
    if (c.tipo === 'meta' || c.tipo === 'control') return pilaGirada(mundo.arcos[c.tipo], sx, sy, c.ang + Math.PI / 2, 1, false);
    const p = mundo.planos[c.tipo];
    if (p) pilaPlana(p[c.variante % p.length], sx, sy);
  }
  function dibujaCoche(c, colores, alfa) { const [sx, sy] = enPantalla(c.x, c.y); pilaGirada(cocheDe(colores), sx, sy, c.ang + Math.PI / 2, alfa, alfa === 1); }
  function dibujaParticulas() {
    for (const p of particulas) { const [sx, sy] = enPantalla(p.x, p.y); b.fillStyle = p.color; b.fillRect(sx, Math.round(sy - p.z), p.t, p.t); }
  }

  // un fotograma: carrera (dominio), dt, el fantasma (o null) y colores(c) del coche de cada participante
  function pinta(carrera, dt, fantasma, colores) {
    if (!mundo) return;
    mueveCamara(carrera.jugador.coche, dt);
    for (const c of carrera.coches) { if (c.suelo) { levanta(c, c.suelo, dt); marcas(c, c.suelo); } }
    mueveParticulas(dt);
    b.imageSmoothingEnabled = false;
    b.fillStyle = mundo.tramo.paisaje.fuera; b.fillRect(0, 0, buf.width, buf.height);
    b.drawImage(mundo.suelo.cv, Math.round(mundo.suelo.x0 - cam.x0), Math.round(mundo.suelo.y0 * K - cam.y0));
    for (const d of visibles(carrera, fantasma, colores)) d.dibuja();
    dibujaParticulas();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, lienzo.width, lienzo.height);
  }
  // un coche suelto, de cara y centrado (para las fichas de los pilotos)
  function retrato(cv, colores) {
    const g = cv.getContext('2d'), p = cocheDe(colores);
    g.clearRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
    LONCHAS.pintaHojaAHoja(g, p, cv.width / 2, cv.height / 2 + 6, Math.PI, SIN_SOMBRA);
  }
  addEventListener('resize', ajusta);
  ajusta();
  return { prepara, pinta, ajusta, retrato, sacude, get K() { return K; } };
};

;
// Fans of Rally · adaptador · MARCADOR: lo que se ve encima de la carrera, en HTML para que las letras salgan nítidas. Arriba el
// tiempo que queda (o el crono en la contrarreloj), la vuelta y el puesto; en medio la cuenta atrás, los letreros y lo que canta el
// copiloto; abajo la velocidad. Arriba a la derecha, un mapa pequeño del tramo con un punto por coche.
'use strict';
RA.creaMarcador = raiz => {
  const $ = s => raiz.querySelector(s), ult = {};
  const pon = (sel, txt) => { if (ult[sel] !== txt) { ult[sel] = txt; $(sel).textContent = txt; } };
  let pista = null, mapa = null, escala = 1, origen = [0, 0], temporizador = null, tCopiloto = null;
  const reloj = s => { const m = Math.floor(s / 60), r = s - m * 60; return `${m}'${r < 10 ? '0' : ''}${r.toFixed(2)}`; };

  function dibujaMapa() {
    const cv = $('#ra-mapa'), g = cv.getContext('2d'), lim = RA.Paisaje.limites(pista, 30);
    escala = Math.min(cv.width / (lim[2] - lim[0]), cv.height / (lim[3] - lim[1])); origen = [lim[0], lim[1]];
    mapa = document.createElement('canvas'); mapa.width = cv.width; mapa.height = cv.height;
    const m = mapa.getContext('2d');
    m.beginPath();
    for (let i = 0; i <= pista.n; i += 4) { const k = i % pista.n, x = (pista.x[k] - origen[0]) * escala, y = (pista.y[k] - origen[1]) * escala; if (i) m.lineTo(x, y); else m.moveTo(x, y); }
    m.lineWidth = 7; m.strokeStyle = '#10141c'; m.lineJoin = 'round'; m.stroke();
    m.lineWidth = 3; m.strokeStyle = '#fff4dc'; m.stroke();
  }
  function prepara(p, modo) {
    pista = p; raiz.dataset.modo = modo;
    $('#ra-tiempo-titulo').textContent = modo === 'campeonato' ? tr('TIEMPO') : tr('CRONO');
    for (const k of Object.keys(ult)) delete ult[k];
    dibujaMapa();
    aviso(''); copiloto('');
  }
  function puntos(carrera) {
    const g = $('#ra-mapa').getContext('2d');
    g.clearRect(0, 0, mapa.width, mapa.height); g.drawImage(mapa, 0, 0);
    for (const c of carrera.coches) {
      const x = (c.coche.x - origen[0]) * escala, y = (c.coche.y - origen[1]) * escala, r = c.jugador ? 4 : 3;
      g.fillStyle = '#10141c'; g.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2);
      g.fillStyle = c.jugador ? '#ffd23f' : '#2f8fd8'; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  function pinta(carrera, coche, ficha) {
    const t = carrera.modo === 'campeonato' ? Math.ceil(carrera.queda) : null;
    pon('#ra-tiempo', t === null ? reloj(carrera.reloj) : String(t));
    raiz.classList.toggle('ra-poco', t !== null && t <= 10 && carrera.estado === 'corriendo');
    pon('#ra-vuelta', `${carrera.vueltaActual}/${carrera.vueltas}`);
    pon('#ra-puesto', carrera.modo === 'campeonato' ? `${carrera.puesto}/${carrera.total}` : reloj(carrera.tiempoVuelta));
    pon('#ra-velocidad', String(RA.Coche.kmh(coche, ficha)));
    puntos(carrera);
  }
  function aviso(texto, clase = '') {
    const el = $('#ra-aviso');
    el.textContent = texto; el.className = clase; el.hidden = !texto;
    clearTimeout(temporizador);
    if (texto) temporizador = setTimeout(() => { el.hidden = true; }, 1600);
  }
  function copiloto(texto) {
    const el = $('#ra-copiloto');
    el.textContent = texto; el.hidden = !texto;
    clearTimeout(tCopiloto);
    if (texto) tCopiloto = setTimeout(() => { el.hidden = true; }, 1400);
  }
  function cuenta(n) { const el = $('#ra-cuenta'); el.textContent = n || ''; el.hidden = !n; }
  return { prepara, pinta, aviso, copiloto, cuenta, reloj };
};

;
// Fans of Rally · adaptador · MANDOS: el gas va solo (como en la recreativa con el pedal a fondo); tú giras y frenas. En el móvil,
// dos botones grandes abajo a la izquierda para girar y uno a la derecha para frenar; en el PC, flechas o A/D para girar y abajo, S o
// espacio para frenar. El giro sube y baja poco a poco, para que tocar el botón no dé un volantazo.
'use strict';
RA.creaMandos = raiz => {
  const pulsado = { izq: false, der: false, freno: false }, teclas = new Set();
  let giro = 0;
  const TECLAS = { izq: ['ArrowLeft', 'a', 'A'], der: ['ArrowRight', 'd', 'D'], freno: ['ArrowDown', 's', 'S', ' '] };
  const tecla = nombre => TECLAS[nombre].some(t => teclas.has(t));
  function boton(el, nombre) {
    const pon = v => e => { e.preventDefault(); pulsado[nombre] = v; el.classList.toggle('ra-pulsado', v); };
    el.addEventListener('pointerdown', pon(true));
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, pon(false));
  }
  raiz.querySelectorAll('[data-mando]').forEach(el => boton(el, el.dataset.mando));
  addEventListener('keydown', e => { teclas.add(e.key); if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); });
  addEventListener('keyup', e => teclas.delete(e.key));
  addEventListener('blur', () => { teclas.clear(); Object.keys(pulsado).forEach(k => { pulsado[k] = false; }); });
  // los mandos de este momento para el coche del jugador
  function lee(dt) {
    const quiere = (pulsado.der || tecla('der') ? 1 : 0) - (pulsado.izq || tecla('izq') ? 1 : 0);
    const rapidez = quiere === 0 ? 9 : Math.sign(quiere) !== Math.sign(giro) ? 10 : 5;
    giro += RA.limita(quiere - giro, -rapidez * dt, rapidez * dt);
    const freno = pulsado.freno || tecla('freno') ? 1 : 0;
    return { giro, gas: freno ? 0 : 1, freno };
  }
  const suelta = () => { giro = 0; teclas.clear(); Object.keys(pulsado).forEach(k => { pulsado[k] = false; }); };
  return { lee, suelta };
};

;
// Fans of Rally · adaptador · SONIDO Y MÚSICA: los efectos, hechos por código con el motor de core (tone y noise: sin archivos), el
// motor del coche (dos osciladores que suben de tono con la velocidad) y qué canción toca en cada pantalla (js/musica.js dice de qué
// juego sale cada una). Todo provisional hasta que lo haga Yoshi. Las funciones sueltas del final son las que pide core por su nombre.
'use strict';
RA.sonido = (() => {
  const puede = () => typeof tone === 'function' && typeof AC !== 'undefined' && AC;
  const SONIDOS = {
    boton: () => tone(520, 620, 0.05, 'square', 0.1),
    cuenta: () => tone(660, 660, 0.18, 'square', 0.16),
    salida: () => tone(1320, 1320, 0.45, 'square', 0.18),
    control: () => { [784, 988, 1319].forEach((f, i) => tone(f, f, 0.1, 'triangle', 0.18, i * 0.07)); },
    vuelta: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.1, 'square', 0.13, i * 0.06)); },
    copiloto: () => tone(900, 1100, 0.05, 'triangle', 0.08),
    choque: () => { noise(0.18, 0.25, 500); tone(120, 60, 0.15, 'sawtooth', 0.14); },
    roce: () => { noise(0.08, 0.14, 1400, 'bandpass'); tone(220, 160, 0.06, 'square', 0.06); },
    derrape: () => noise(0.12, 0.06, 2600, 'bandpass'),
    tierra: () => noise(0.1, 0.05, 700, 'lowpass'),
    meta: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.14, 'triangle', 0.18, i * 0.09)); },
    sinTiempo: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.9, 0.22, 'sawtooth', 0.16, i * 0.17)); },
  };
  let motor = null;
  function arrancaMotor() {
    if (!puede() || motor) return;
    const a = AC.createOscillator(), b = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
    a.type = 'sawtooth'; b.type = 'square'; b.detune.value = 12; f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = 0.045;
    a.connect(f); b.connect(f); f.connect(g); g.connect(master); a.start(); b.start();
    motor = { a, b, f, g };
  }
  // la velocidad en km/h y si el gas está pisado: el tono sube por marchas (cada marcha vuelve a bajar un poco)
  function motorA(kmh, gas) {
    if (!motor) return;
    const marcha = Math.min(5, Math.floor(kmh / 42)), dentro = (kmh - marcha * 42) / 42, hz = 46 + marcha * 9 + dentro * 55 + (gas ? 6 : 0);
    const t = AC.currentTime;
    motor.a.frequency.setTargetAtTime(hz, t, 0.05); motor.b.frequency.setTargetAtTime(hz * 0.5, t, 0.05);
    motor.g.gain.setTargetAtTime(gas ? 0.05 : 0.03, t, 0.1);
  }
  function paraMotor() {
    if (!motor) return;
    const m = motor; motor = null;
    m.g.gain.setTargetAtTime(0, AC.currentTime, 0.05);
    setTimeout(() => { try { m.a.stop(); m.b.stop(); m.g.disconnect(); } catch (e) { console.error(e); } }, 300);
  }
  const ultimo = {};
  function suena(nombre, cadaMs = 0) {
    if (!puede() || !SONIDOS[nombre]) return;
    const ahora = performance.now();
    if (cadaMs && ahora - (ultimo[nombre] || 0) < cadaMs) return;
    ultimo[nombre] = ahora; SONIDOS[nombre]();
  }
  return { suena, arrancaMotor, motorA, paraMotor, nombres: () => Object.keys(SONIDOS) };
})();

// la canción que quiere cada pantalla: la pone pantallas.js con RA.musica.quiere('…')
RA.musica = (() => {
  let quiere = 'raTitulo';
  return {
    quiere(n) { quiere = n; },
    // un final que suena una vez (raGana, raPierde) y luego vuelve solo la del menú
    jingle(n) { quiere = 'raTitulo'; if (typeof AC !== 'undefined' && AC && M.bus && TRACKS[n]) musicSet(n); },
    get actual() { return quiere; },
  };
})();
function sonidoApagado() { return false; }
function volGeneral() { return 1; }
function volMusica() { return 0.32; }
// qué canción toca: la llama principal.js cada poco
function musicUpdate() {
  if (typeof AC === 'undefined' || !AC || !M.bus || typeof TRACKS === 'undefined') return;
  const quiere = RA.musica.actual;
  if (M.name !== quiere && TRACKS[quiere] && !(M.trk && M.trk.once)) musicSet(quiere);
}

;
// Fans of Rally · adaptador · JUEGO: el bucle de una carrera. Cada fotograma lee los mandos, mueve la carrera del dominio, graba el
// fantasma (en la contrarreloj), cuenta lo que pasa (letreros, copiloto, sonidos) y la dibuja. Al acabar avisa a quien la empezó
// con fin(carrera). La pausa congela todo.
'use strict';
RA.creaJuego = ({ vista, marcador, mandos, sesion, reglas }) => {
  let carrera = null, tramo = 0, pista = null, pausado = false, alAcabar = null, ultimo = 0, vivo = false;
  let grabando = null, fantasma = null, cantado = null, finVisto = false;
  const piloto = () => sesion.piloto();
  const colores = c => (c.jugador ? piloto().colores : (RA.RIVALES.find(r => r.id === c.id) || RA.RIVALES[0]).colores);

  function empieza(modo, indice, fin) {
    tramo = indice; pista = sesion.pista(indice); carrera = sesion.carrera(modo, indice); alAcabar = fin;
    fantasma = modo === 'contrarreloj' ? sesion.fantasmaDe(indice) : null;
    grabando = RA.Fantasma.nuevo(reglas.carrera.muestraFantasma);
    vista.prepara(pista, RA.TRAMOS[indice], sesion.paisaje(indice));
    marcador.prepara(pista, modo);
    mandos.suelta(); pausado = false; cantado = null; finVisto = false;
    RA.musica.quiere(modo === 'contrarreloj' ? 'gamer' : RA.TRAMOS[indice].musica);
    RA.sonido.arrancaMotor();
    marcador.cuenta(String(reglas.carrera.cuentaAtras)); RA.sonido.suena('cuenta');
    if (!vivo) { vivo = true; ultimo = performance.now(); requestAnimationFrame(fotograma); }
  }
  const EVENTOS = {
    cuenta: e => { marcador.cuenta(String(e.numero)); RA.sonido.suena('cuenta'); },
    salida: () => { marcador.cuenta(''); marcador.aviso(tr(RA.TEXTOS.salida), 'ra-verde'); RA.sonido.suena('salida'); },
    control: () => { marcador.aviso(tr(RA.TEXTOS.control), 'ra-amarillo'); RA.sonido.suena('control'); },
    ultimaVuelta: () => { marcador.aviso(tr(RA.TEXTOS.ultimaVuelta), 'ra-naranja'); },
    vuelta: e => vueltaHecha(e),
    golpe: e => { if (e.fuerza > 40) { RA.sonido.suena('choque', 250); vista.sacude(Math.min(4, e.fuerza / 50)); } },
    golpeCoche: () => RA.sonido.suena('roce', 200),
    meta: () => { marcador.aviso(tr(RA.TEXTOS.meta), 'ra-verde'); RA.sonido.suena('meta'); },
    sinTiempo: () => { marcador.aviso(tr(RA.TEXTOS.sinTiempo), 'ra-rojo'); RA.sonido.suena('sinTiempo'); },
  };
  function vueltaHecha(e) {
    RA.sonido.suena('vuelta');
    if (carrera.modo !== 'contrarreloj') { grabando = RA.Fantasma.nuevo(reglas.carrera.muestraFantasma); return; }
    if (sesion.apuntaVuelta(tramo, e.tiempo, grabando)) { fantasma = sesion.fantasmaDe(tramo); marcador.aviso(tr(RA.TEXTOS.mejorVuelta), 'ra-amarillo'); }
    grabando = RA.Fantasma.nuevo(reglas.carrera.muestraFantasma);
  }
  function canta() {
    const aviso = RA.Copiloto.aviso(pista, carrera.jugador.i);
    if (aviso && aviso !== cantado) { marcador.copiloto(tr(RA.TEXTOS.copiloto[aviso])); RA.sonido.suena('copiloto'); }
    cantado = aviso;
  }
  function avanza(dt) {
    const yo = carrera.jugador;
    const mio = RA.dev && RA.dev.autopiloto ? RA.IA.mandos(yo.coche, yo.ficha, pista, yo.i, reglas.ia, { pericia: 0.95, carril: 0, goma: 0 }) : mandos.lee(dt);
    const mandosDe = c => (c.jugador ? mio : RA.IA.mandos(c.coche, c.ficha, pista, c.i, reglas.ia, { ...c, goma: gomaDe(c) }));
    for (const e of carrera.paso(dt, mandosDe)) (EVENTOS[e.tipo] || (() => {}))(e);
    if (carrera.estado === 'corriendo') { RA.Fantasma.apunta(grabando, carrera.tiempoVuelta, yo.coche); canta(); }
    if (yo.coche.derrape > 0.3 && yo.suelo === 'asfalto') RA.sonido.suena('derrape', 110);
    RA.sonido.motorA(RA.Coche.kmh(yo.coche, yo.ficha), mio.gas > 0);
  }
  // los rivales aflojan si vas muy atrás y aprietan si vas muy delante (poco: es una recreativa, no un regalo)
  function gomaDe(c) {
    const yo = carrera.jugador, d = (yo.vuelta * pista.n + yo.i) - (c.vuelta * pista.n + c.i);
    return RA.limita(d / (pista.n * 0.25), -1, 1);
  }
  function fotograma(ms) {
    if (!carrera) { vivo = false; return; }
    const dt = Math.min(0.05, (ms - ultimo) / 1000); ultimo = ms;
    if (!pausado && !document.hidden) {
      try { avanza(dt); } catch (e) { console.error(e); }
      const sombra = fantasma ? RA.Fantasma.posicion(fantasma, carrera.tiempoVuelta) : null;
      vista.pinta(carrera, dt, carrera.estado === 'corriendo' ? sombra : null, colores);
      marcador.pinta(carrera, carrera.jugador.coche, carrera.jugador.ficha);
      compruebaFin();
    }
    requestAnimationFrame(fotograma);
  }
  function compruebaFin() {
    if (finVisto || (carrera.estado !== 'fin' && carrera.estado !== 'sinTiempo')) return;
    finVisto = true; RA.sonido.paraMotor();
    const acabada = carrera;
    setTimeout(() => { if (carrera === acabada && alAcabar) alAcabar(acabada); }, 1800);
  }
  function sal() { carrera = null; RA.sonido.paraMotor(); mandos.suelta(); }
  function pausa(si) { pausado = si; if (si) { RA.sonido.paraMotor(); mandos.suelta(); } else { RA.sonido.arrancaMotor(); ultimo = performance.now(); } }
  return { empieza, sal, pausa, get carrera() { return carrera; }, get tramo() { return tramo; }, get enCarrera() { return !!carrera; } };
};

;
// Fans of Rally · adaptador · PANTALLAS: los menús en HTML encima del juego. Inicio, elegir piloto, elegir tramo (contrarreloj), la
// previa de cada tramo del campeonato, la pausa y los resultados. Solo hay una a la vez en #ra-menu; durante la carrera se esconde y
// se ve el marcador. Botones de colores de Fans Of (naranja, azul, verde, amarillo; nada de lila ni de gris).
'use strict';
RA.creaPantallas = ({ raiz, sesion, juego, vista }) => {
  const menu = raiz.querySelector('#ra-menu'), hud = raiz.querySelector('#ra-hud');
  const crea = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos.filter(h => h !== null)); return e; };
  const boton = (texto, clase, accion) => crea('button', { className: `ra-boton ${clase}`, textContent: texto, onclick: () => { RA.sonido.suena('boton'); accion(); } });
  const ordinal = n => tr('Puesto {n}', { n });   // el «º» no está en la letra de píxel
  const nombreDe = id => (id === 'jugador' ? sesion.piloto().nombre : (RA.RIVALES.find(r => r.id === id) || {}).nombre || id);
  let modo = 'campeonato';

  function ve(...hijos) {
    juego.sal(); hud.hidden = true; menu.hidden = false;
    menu.replaceChildren(crea('div', { className: 'ra-pantalla' }, ...hijos));
    menu.scrollTop = 0;
  }
  function retrato(colores, tam = 96) {
    const cv = crea('canvas', { className: 'ra-retrato', width: 40, height: 44 });
    cv.style.width = tam + 'px'; cv.style.height = Math.round(tam * 1.1) + 'px';
    vista.retrato(cv, colores);
    return cv;
  }
  // ---- inicio
  function inicio() {
    RA.musica.quiere('raTitulo');
    const r = sesion.records, p = sesion.piloto();
    ve(crea('h1', { className: 'ra-logo' }, crea('small', { textContent: 'FANS OF' }), crea('b', { textContent: 'RALLY' })),
      crea('p', { className: 'ra-lema', textContent: tr('Rally de recreativa con los Animales Locos contra los coches de empresa de Microblizz.') }),
      crea('div', { className: 'ra-piloto-actual' }, retrato(p.colores, 84), crea('div', {}, crea('span', { textContent: tr('Tu piloto') }), crea('b', { textContent: p.nombre }))),
      crea('div', { className: 'ra-botones' },
        boton(tr('Campeonato'), 'ra-naranja', () => { modo = 'campeonato'; sesion.empiezaCampeonato(); previa(); }),
        boton(tr('Contrarreloj'), 'ra-azul', () => { modo = 'contrarreloj'; tramos(); }),
        boton(tr('Cambiar de piloto'), 'ra-verde', pilotos)),
      r.campeonato ? crea('p', { className: 'ra-nota', textContent: tr('Mejor campeonato: {p} puntos con {n}', { p: r.campeonato.puntos, n: (RA.PILOTOS.find(x => x.id === r.campeonato.piloto) || p).nombre }) }) : null);
  }
  // ---- pilotos
  function barra(nombre, v) { return crea('div', { className: 'ra-barra' }, crea('span', { textContent: tr(nombre) }), crea('i', { style: `--v:${Math.round((v - 0.88) / 0.24 * 100)}%` })); }
  function pilotos() {
    const lista = RA.PILOTOS.map(p => crea('button', { className: `ra-ficha${p.id === sesion.piloto().id ? ' ra-elegido' : ''}`, onclick: () => { RA.sonido.suena('boton'); sesion.eligePiloto(p.id); inicio(); } },
      retrato(p.colores, 64),
      crea('div', { className: 'ra-ficha-texto' }, crea('b', { textContent: p.nombre }), crea('small', { textContent: tr(p.lema) }),
        barra('Velocidad', p.velocidad), barra('Agarre', p.agarre), barra('Aceleración', p.aceleracion))));
    ve(crea('h2', { className: 'ra-titulo', textContent: tr('Elige piloto') }), crea('div', { className: 'ra-lista' }, ...lista), boton(tr('Volver'), 'ra-azul', inicio));
  }
  // ---- contrarreloj: elegir tramo
  function tramos() {
    const lista = RA.TRAMOS.map((t, i) => {
      const mejor = sesion.mejorVuelta(i);
      return crea('button', { className: `ra-tramo ra-tramo-${t.id}`, onclick: () => { RA.sonido.suena('boton'); corre(i); } },
        crea('b', { textContent: tr(t.nombre) }), crea('small', { textContent: tr(t.lema) }),
        crea('span', { textContent: mejor ? tr('Mejor vuelta: {t}', { t: RA.reloj(mejor) }) : tr('Sin tiempo todavía') }));
    });
    ve(crea('h2', { className: 'ra-titulo', textContent: tr('Contrarreloj') }),
      crea('p', { className: 'ra-lema', textContent: tr('Tres vueltas tú solo. Tu mejor vuelta se queda como fantasma para la próxima.') }),
      crea('div', { className: 'ra-lista' }, ...lista), boton(tr('Volver'), 'ra-azul', inicio));
  }
  // ---- campeonato: la previa de cada tramo
  function previa() {
    const t = sesion.temporada, tr0 = RA.TRAMOS[t.tramo];
    ve(crea('p', { className: 'ra-etiqueta', textContent: tr('Tramo {a} de {b}', { a: t.tramo + 1, b: RA.TRAMOS.length }) }),
      crea('h2', { className: `ra-titulo ra-grande ra-tramo-${tr0.id}`, textContent: tr(tr0.nombre) }),
      crea('p', { className: 'ra-lema', textContent: tr(tr0.lema) }),
      crea('ul', { className: 'ra-reglas' }, crea('li', { textContent: tr('Dos vueltas. Sales el último.') }),
        crea('li', { textContent: tr('Cada control y cada paso por meta suman tiempo. Si llega a cero, se acabó.') }),
        crea('li', { textContent: tr('Fuera de la carretera se frena mucho. En tierra, barro y nieve se derrapa.') })),
      boton(tr('¡A correr!'), 'ra-naranja', () => corre(t.tramo)), boton(tr('Abandonar'), 'ra-azul', inicio));
  }
  function corre(i) {
    menu.hidden = true; hud.hidden = false; vista.ajusta();
    juego.empieza(modo, i, carrera => (modo === 'campeonato' ? resultado(carrera) : finContrarreloj(carrera, i)));
  }
  // ---- resultados
  function tabla(filas) {
    return crea('ol', { className: 'ra-tabla' }, ...filas.map(([id, txt]) => crea('li', { className: id === 'jugador' ? 'ra-yo' : '' }, crea('span', { textContent: nombreDe(id) }), crea('b', { textContent: txt }))));
  }
  function resultado(carrera) {
    const sin = carrera.estado === 'sinTiempo', clasif = carrera.clasificacion();
    sesion.apuntaCarrera(clasif, sin);
    const t = sesion.temporada;
    if (t.acabado) return finCampeonato();
    RA.musica.jingle('raGana');
    ve(crea('p', { className: 'ra-etiqueta', textContent: tr('Tramo {a} terminado', { a: t.tramo }) }),
      crea('h2', { className: 'ra-titulo ra-grande', textContent: ordinal(carrera.puesto) }),
      crea('p', { className: 'ra-lema', textContent: tr('Puntos del campeonato') }),
      tabla(sesion.tabla().map(([id, p]) => [id, String(p)])),
      boton(tr('Siguiente tramo'), 'ra-naranja', previa), boton(tr('Abandonar'), 'ra-azul', inicio));
  }
  function finCampeonato() {
    const t = sesion.temporada, puesto = sesion.tabla().findIndex(([id]) => id === 'jugador') + 1;
    if (t.sinTiempo) {
      RA.musica.jingle('raPierde');
      return ve(crea('h2', { className: 'ra-titulo ra-grande ra-rojo', textContent: tr('SIN TIEMPO') }),
        crea('p', { className: 'ra-lema', textContent: tr('Game over. ¿Yeah? Microblizz se queda la copa y la pone en recepción.') }),
        boton(tr('Reintentar el campeonato'), 'ra-naranja', () => { sesion.empiezaCampeonato(); previa(); }), boton(tr('Menú'), 'ra-azul', inicio));
    }
    RA.musica.jingle(puesto === 1 ? 'raGana' : 'raPierde');
    ve(crea('p', { className: 'ra-etiqueta', textContent: tr('Campeonato terminado') }),
      crea('h2', { className: 'ra-titulo ra-grande', textContent: puesto === 1 ? tr('¡CAMPEÓN!') : ordinal(puesto) }),
      t.record ? crea('p', { className: 'ra-nota ra-amarillo', textContent: tr('¡Nuevo récord de puntos!') }) : null,
      tabla(sesion.tabla().map(([id, p]) => [id, String(p)])),
      boton(tr('Otro campeonato'), 'ra-naranja', () => { sesion.empiezaCampeonato(); previa(); }), boton(tr('Menú'), 'ra-azul', inicio));
  }
  function finContrarreloj(carrera, i) {
    RA.musica.jingle('raGana');
    const vueltas = carrera.vueltasHechas, mejor = Math.min(...vueltas), record = sesion.mejorVuelta(i);
    ve(crea('p', { className: 'ra-etiqueta', textContent: tr(RA.TRAMOS[i].nombre) }),
      crea('h2', { className: 'ra-titulo ra-grande', textContent: RA.reloj(carrera.reloj) }),
      crea('ol', { className: 'ra-tabla' }, ...vueltas.map((v, k) => crea('li', { className: v === mejor ? 'ra-yo' : '' }, crea('span', { textContent: tr('Vuelta {n}', { n: k + 1 }) }), crea('b', { textContent: RA.reloj(v) })))),
      crea('p', { className: 'ra-nota', textContent: tr('Récord del tramo: {t}', { t: RA.reloj(record) }) }),
      boton(tr('Repetir'), 'ra-naranja', () => corre(i)), boton(tr('Otro tramo'), 'ra-verde', tramos), boton(tr('Menú'), 'ra-azul', inicio));
  }
  // ---- pausa (botón del marcador)
  function pausa() {
    if (!juego.enCarrera) return;
    juego.pausa(true);
    const capa = raiz.querySelector('#ra-pausa');
    capa.replaceChildren(crea('div', { className: 'ra-pantalla ra-centro' }, crea('h2', { className: 'ra-titulo', textContent: tr('Pausa') }),
      boton(tr('Seguir'), 'ra-naranja', () => { capa.hidden = true; juego.pausa(false); }),
      boton(tr('Reintentar'), 'ra-verde', () => { capa.hidden = true; modo === 'campeonato' ? previa() : corre(juego.tramo); }),
      boton(tr('Salir al menú'), 'ra-azul', () => { capa.hidden = true; inicio(); })));
    capa.hidden = false;
  }
  raiz.querySelector('#ra-boton-pausa').addEventListener('click', pausa);
  document.addEventListener('visibilitychange', () => { if (document.hidden && juego.enCarrera && raiz.querySelector('#ra-pausa').hidden) pausa(); });
  return { inicio, enPartida: () => juego.enCarrera };
};
// un tiempo como 1'05.32
RA.reloj = s => { if (s === null || s === undefined || !isFinite(s)) return '--'; const m = Math.floor(s / 60), r = s - m * 60; return `${m}'${r < 10 ? '0' : ''}${r.toFixed(2)}`; };

;
// Fans of Rally · PRINCIPAL: la composición. Crea la sesión, la vista, el marcador, los mandos, el bucle de la carrera y las pantallas,
// y enseña el inicio. Es el único archivo que conoce todas las piezas. Prototipo solo para la alfa: fuera de la alfa y del modo
// desarrollo no arranca y enseña un aviso.
'use strict';
RA.abierto = () => !!(NUCLEO.alfa || NUCLEO.desarrollo);

RA.quitaCarga = () => {
  const carga = document.getElementById('ra-carga');
  if (carga) carga.remove();
  NUCLEO.listo();   // la splash de core espera a esto para irse
};

RA.arranca = () => {
  const raiz = document.getElementById('ra-escenario');
  if (!RA.abierto()) {   // la release: el prototipo no se enseña todavía
    raiz.querySelector('#ra-menu').replaceChildren(Object.assign(document.createElement('p'), { className: 'ra-lema ra-obras', textContent: tr('Este prototipo está en obras. Vuelve pronto.') }));
    return RA.quitaCarga();
  }
  const sesion = RA.creaSesion({ almacen: RA.creaAlmacenLocal(AJUSTES.guardado, localStorage), reglas: AJUSTES, pilotos: RA.PILOTOS, rivales: RA.RIVALES, tramos: RA.TRAMOS });
  const vista = RA.creaVista(document.getElementById('ra-lienzo'));
  const juego = RA.creaJuego({ vista, marcador: RA.creaMarcador(raiz.querySelector('#ra-hud')), mandos: RA.creaMandos(raiz), sesion, reglas: AJUSTES });
  RA.pantallas = RA.creaPantallas({ raiz, sesion, juego, vista });
  window.enPartida = () => RA.pantallas.enPartida();   // core pregunta con este nombre si se está jugando
  if (NUCLEO.desarrollo) RA.dev = { autopiloto: false };   // solo en local: RA.dev.autopiloto = true en la consola y tu coche lo lleva la IA (para probar)
  RA.pantallas.inicio();
  RA.quitaCarga();
  setInterval(() => { try { musicUpdate(); } catch (e) { console.error(e); } }, 300);   // la música nunca debe parar el juego
};
RA.arranca();
