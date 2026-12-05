// Fans Of · paquete games/pinball/paquetes/juego.js (construir, ADR 276): 57 archivos; la tabla de líneas va en games/pinball/paquetes/juego.js.lineas.json
// Fans of Pinball · dominio · EVENTOS: la lista CERRADA de lo que puede pasar en la mesa y los datos que lleva cada uno. Partida.paso()
// devuelve los eventos de ese paso como { tipo, ...datos } y la pantalla pone con ellos sonido, vibración y efectos. Posiciones en
// unidades del mundo; segundos; `dano`, `puntos` y `fichas` ya con todos los multiplicadores. Un evento que no está aquí, o al que le
// falta un dato, es un fallo de programación (PB.eventoMal lo dice; los tests lo comprueban en cada paso).
'use strict';
PB.EVENTOS = PB.congela({
  golpe: ['x', 'y', 'objetivo', 'dano', 'fuerte', 'critico'],     // la bola golpea algo con vida (objetivo: vasija, cofre, becario…, caja, jefe)
  rompe: ['x', 'y', 'clase', 'puntos', 'fichas'],                 // se rompe (clase): vasija, cofre, caja (del jefe), cubito o cafe
  cofre: ['x', 'y', 'fichas', 'segundos'],                        // además de «rompe»: el cofre suelta fichas y tiempo
  enemigo_vencido: ['x', 'y', 'clase', 'puntos', 'fichas', 'segundos'],   // clase: becario, cafetero, fichador, casco
  pala: ['pala', 'x', 'y', 'fuerza'],                             // una pala en movimiento golpea la bola (fuerza = velocidad de salida)
  bola_perdida: ['x', 'y', 'criatura', 'segundos', 'siguiente'],  // segundos quitados (0 en el CAOS); siguiente criatura (null si no sale otra)
  caos_empieza: ['segundos', 'bolas'],
  caos_acaba: ['criatura'],                                       // la criatura que se queda de bola
  escalera_abierta: ['x', 'y'],                                  // se abre el ascensor (el nombre viene de la escalera)
  escalera_entra: ['x', 'y', 'segundos', 'puntos', 'fichas', 'expres', 'planta'],   // la bola entra en el ascensor; planta = la nueva
  por_los_pelos: ['x', 'y', 'camaraLenta', 'factor'],             // cámara lenta: segundos reales y parte de velocidad
  jefe_aviso: ['pala', 'x', 'y', 'segundos'],                     // el láser apunta a una pala (x, y: la pala)
  pala_congelada: ['pala', 'x', 'y', 'segundos'],
  jefe_golpe: ['x', 'y', 'dano', 'vida', 'vidaMax'],
  jefe_vencido: ['x', 'y', 'puntos', 'fichas', 'camaraLenta', 'factor'],
  mejora: ['mejora', 'nivel'],                                    // nivel = cuántas tiene ya de esa mejora
  tiempo_fuera: ['planta'],
  fin: ['resultado', 'planta', 'puntos', 'fichas'],               // resultado: 'tiempo' | 'victoria'
  // los que añadió N2 porque la pantalla los necesita (sonido o letrero propio)
  seta: ['x', 'y', 'puntos'],
  explosion: ['x', 'y', 'radio', 'dano', 'origen'],               // origen: salto, dinamita, basura, rebote
  poder: ['criatura', 'poder', 'x', 'y'],                         // se activa un poder (el zorro se esconde, el castor arma la dinamita…)
  salvabolas: ['x', 'y', 'clase'],                                // clase: 'salvabolas' (vuelve al lanzador) | 'salvavidas' (rebota del hueco)
  empujon: ['x', 'y', 'motivo'],                                  // motivo: 'quieta' | 'sin_tocar'
  pala_lenta: ['pala', 'x', 'y', 'segundos'],                     // un café dio en una pala
  fichaje: ['x', 'y', 'segundos'],                                // el fichador quita tiempo
  jefe_nucleo: ['x', 'y', 'segundos'],                            // se abre el núcleo del jefe
  jefe_llama: ['x', 'y', 'cuantos'],                              // el jefe llama a becarios
  sala_empieza: ['planta', 'clase', 'reloj'],                     // clase: normal | tesoro | jefe
  rampa: ['x', 'y'],                                              // la bola entra en la rampa y sube a la fotocopiadora
  // los de la mesa con decorado grande (0.2.0): el ascensor sigue usando los nombres escalera_abierta y escalera_entra
  maquina: ['x', 'y', 'id', 'puntos', 'fichas'],                  // la bola da en una máquina de café (id: 0, 1 o 2)
  rebotador: ['x', 'y', 'lado', 'puntos'],                        // patada de un rebotador (lado: izquierdo | derecho)
  fotocopia: ['x', 'y', 'puntos', 'fichas'],                      // la fotocopiadora escupe la bola arriba, con papeles volando
  tienda_entra: ['x', 'y', 'fichas'],                             // la bola entra en la tienda de Lola: la mesa se para
  tienda_sin_fichas: ['x', 'y', 'faltan'],                        // la bola da en la persiana sin fichas para lo más barato
  tienda_compra: ['mejora', 'precio'],                            // además del evento «mejora»
  tienda_sale: ['x', 'y', 'mejora'],                              // la bola vuelve a la mesa (mejora: la comprada, o '' si no compró)
});
// lo que le falta a un evento para valer: '' si está bien
PB.eventoMal = e => {
  if (!e || typeof e.tipo !== 'string' || !PB.EVENTOS[e.tipo]) return 'tipo desconocido: ' + (e && e.tipo);
  const falta = PB.EVENTOS[e.tipo].filter(campo => e[campo] === undefined);
  return falta.length ? e.tipo + ' sin ' + falta.join(', ') : '';
};
// apunta un evento en la lista del paso de la partida `s` (el dato `tipo` es siempre el del evento: las clases van en `clase`)
PB.emite = (s, tipo, datos) => { s.ev.push({ ...datos, tipo }); };

;
// Fans of Pinball · dominio · AZAR: el dominio no tira dados por su cuenta. PB.azar(semilla) da un generador que, con la misma semilla,
// repite siempre la misma serie: así una partida se puede repetir en un test o con un robot. La semilla la pone quien crea la partida.
'use strict';
PB.azar = semilla => {
  let a = semilla >>> 0;
  // un número en [0, 1) (mulberry32)
  const uno = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    uno,
    entre: (min, max) => min + uno() * (max - min),                    // un número en [min, max)
    entero: (min, max) => min + Math.floor(uno() * (max - min + 1)),   // un entero de min a max, los dos incluidos
    elige: lista => lista[Math.floor(uno() * lista.length)],
    pasa: probabilidad => uno() < probabilidad,
  };
};

;
// Fans of Pinball · dominio · GEOMETRÍA: lo justo para que la bola (un círculo) choque con segmentos, círculos y palas (cápsulas que
// giran). Sin basura: el punto más cercano y la normal del último choque se guardan en objetos reutilizados (PB.geo.P y PB.geo.N), que
// valen hasta la siguiente llamada. Separar siempre saca la bola por la normal, desde el punto más cercano hacia el centro de la bola:
// como en cada subpaso nada se acerca más de medio radio, el centro nunca ha cruzado al otro lado y la bola sale por donde llegó.
'use strict';
PB.geo = (() => {
  const P = { t: 0, x: 0, y: 0 };
  const N = { x: 0, y: -1 };
  // el punto del segmento a-b más cercano a (px, py): deja en P su posición y el parámetro t (0 en a, 1 en b)
  function cercano(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = Math.min(1, Math.max(0, t));
    P.t = t; P.x = ax + t * dx; P.y = ay + t * dy;
    return P;
  }
  // distancia al cuadrado de (px, py) al segmento a-b (deja el punto en P)
  function dist2Segmento(px, py, ax, ay, bx, by) {
    cercano(px, py, ax, ay, bx, by);
    const dx = px - P.x, dy = py - P.y;
    return dx * dx + dy * dy;
  }
  // ¿la bola se solapa con un círculo de centro (cx, cy) y radio `radio`? (radio 0: un punto)
  function toca(b, cx, cy, radio) {
    const dx = b.x - cx, dy = b.y - cy, lim = b.r + radio;
    return dx * dx + dy * dy < lim * lim;
  }
  // deja en N la normal de (cx, cy) hacia la bola
  function normal(b, cx, cy) {
    const dx = b.x - cx, dy = b.y - cy, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1e-9) { N.x = dx / d; N.y = dy / d; } else { N.x = 0; N.y = -1; }
    return d;
  }
  // velocidad con que la bola se acerca a (cx, cy), que se mueve a (vcx, vcy): positiva si se acercan
  function impacto(b, cx, cy, vcx, vcy) {
    normal(b, cx, cy);
    return -((b.vx - vcx) * N.x + (b.vy - vcy) * N.y);
  }
  // saca la bola del círculo (cx, cy, radio) por la normal y refleja su velocidad relativa con el rebote dado. Devuelve la velocidad
  // de acercamiento que traía (0 si ya se alejaba)
  function rebota(b, cx, cy, radio, vcx, vcy, rebote) {
    normal(b, cx, cy);
    const lim = b.r + radio;
    b.x = cx + N.x * lim; b.y = cy + N.y * lim;
    const vn = (b.vx - vcx) * N.x + (b.vy - vcy) * N.y;
    if (vn >= 0) return 0;
    b.vx -= (1 + rebote) * vn * N.x; b.vy -= (1 + rebote) * vn * N.y;
    return -vn;
  }
  const rapidez = b => Math.sqrt(b.vx * b.vx + b.vy * b.vy);
  // recorta la velocidad de la bola al tope
  function limita(b, tope) {
    const v = rapidez(b);
    if (v > tope) { b.vx *= tope / v; b.vy *= tope / v; }
  }
  return { P, N, cercano, dist2Segmento, toca, normal, impacto, rebota, rapidez, limita };
})();

;
// Fans of Pinball · dominio · MESA: la parte fija de la mesa de dos niveles, hecha una vez desde AJUSTES.mesa: las paredes (con los
// marcos y las puertas del ascensor y de la tienda de Lola, y los rebotadores, cuya cara de dentro da patada), las máquinas de café,
// en qué nivel está una altura y si un sitio está libre para poner algo sin que se solape con paredes, palas, máquinas, la boca del
// ascensor, la puerta de la tienda, las salidas ni con otras cosas (lo usan el generador de salas, los enemigos y el jefe).
'use strict';
PB.mesa = (() => {
  // pared = { ax, ay, bx, by, tipo: 'pared' | 'marco' | 'puerta' | 'rebotador' } (el rebotador lleva además su índice i)
  const pared = (s, tipo) => ({ ax: s[0], ay: s[1], bx: s[2], by: s[3], tipo });
  // los tres lados de un rebotador: la cara de dentro (a → c) da patada; los otros dos son pared
  const rebotador = (r, i) => [{ ...pared([r.a[0], r.a[1], r.c[0], r.c[1]], 'rebotador'), i }, pared([r.a[0], r.a[1], r.b[0], r.b[1]], 'pared'),
    pared([r.b[0], r.b[1], r.c[0], r.c[1]], 'pared')];
  // el hueco de la tienda: marcos a los lados de la puerta y el techo de dentro (la puerta, aparte: solo cierra a veces)
  const tienda = t => [pared([t.x0, t.fondo, t.x0, t.techo], 'marco'), pared([t.x1, t.fondo, t.x1, t.techo], 'marco'),
    pared([t.x0, t.techo, t.x1, t.techo], 'pared')];
  function crea(reglas) {
    const m = reglas.mesa, e = m.escalera, t = m.tienda;
    const paredes = m.paredes.map(s => pared(s, 'pared'));
    paredes.push(pared([e.x0, 0, e.x0, e.fondo], 'marco'), pared([e.x1, 0, e.x1, e.fondo], 'marco'), ...tienda(t));
    m.rebotadores.forEach((r, i) => paredes.push(...rebotador(r, i)));
    const maquinas = m.maquinas.map(([x, y], i) => ({ id: i, x, y, r: m.radioMaquina }));
    return { reglas: m, paredes, maquinas, puerta: pared([e.x0, e.fondo, e.x1, e.fondo], 'puerta'),
      puertaTienda: pared([t.x0, t.fondo, t.x1, t.fondo], 'puerta') };
  }
  // el id del nivel en que está la altura y ('arriba' | 'abajo')
  const nivelDe = (m, y) => (y < m.niveles[0].y1 ? m.niveles[0].id : m.niveles[1].id);
  const nivel = (m, id) => m.niveles.find(n => n.id === id);
  // lejos de todas las paredes (y de las puertas del ascensor y de la tienda)
  function lejosDeParedes(mesa, x, y, hueco) {
    const todas = mesa.paredes.concat(mesa.puerta, mesa.puertaTienda);
    return todas.every(p => PB.geo.dist2Segmento(x, y, p.ax, p.ay, p.bx, p.by) >= hueco * hueco);
  }
  const ANGULOS = 6;   // posiciones de la pala que se miran entre el reposo y arriba (cada unos 15 grados)
  // lejos de lo que barre una pala al girar (la cápsula en cada posición entre el reposo y arriba)
  function lejosDePala(p, x, y, hueco) {
    const lim = (p.grosor + hueco) * (p.grosor + hueco);
    for (let i = 0; i <= ANGULOS; i++) {
      const a = p.reposo + (p.arriba - p.reposo) * i / ANGULOS;
      if (PB.geo.dist2Segmento(x, y, p.x, p.y, p.x + Math.cos(a) * p.largo, p.y + Math.sin(a) * p.largo) < lim) return false;
    }
    return true;
  }
  const lejosDePalas = (m, x, y, hueco) => m.palas.every(p => lejosDePala(p, x, y, hueco));
  const lejosDeProhibidas = (m, x, y, r) => m.prohibidas.every(z => Math.hypot(x - z.x, y - z.y) >= z.r + r);
  // lejos de otras cosas { x, y, r } (las que no estén vivas no cuentan)
  const lejosDeCosas = (cosas, x, y, r, hueco) => cosas.every(c => c.vivo === false || Math.hypot(x - c.x, y - c.y) >= c.r + r + hueco);
  // ¿cabe una cosa de radio r en (x, y) dejando `hueco` libre alrededor? (las máquinas de café cuentan siempre, aunque se retiren)
  function libre(mesa, x, y, r, cosas, hueco) {
    const m = mesa.reglas;
    if (x - r < 0 || x + r > m.ancho || y - r < 0 || y + r > m.alto) return false;
    return lejosDeParedes(mesa, x, y, r + hueco) && lejosDePalas(m, x, y, r + hueco) && lejosDeProhibidas(m, x, y, r)
      && lejosDeCosas(mesa.maquinas, x, y, r, hueco) && lejosDeCosas(cosas, x, y, r, hueco);
  }
  return { crea, nivelDe, nivel, libre, lejosDeCosas, lejosDeParedes };
})();

;
// Fans of Pinball · dominio · PALAS: cada pala es una cápsula (segmento con grosor) que gira alrededor de su pivote con velocidad angular.
// Con el dedo apoyado sube hasta arriba y se queda (así se atrapa la bola); al soltar baja. Congelada (cubito del jefe) se queda abajo y
// hace de pared; lenta (café) gira a menos velocidad. Al golpear transmite su velocidad a la bola: la del punto de contacto, w × r.
'use strict';
PB.palas = (() => {
  const crea = def => ({ ...def, ang: def.reposo, w: 0, pulsada: false, congelada: 0, lenta: 0 });
  // la punta de la pala (deja x, y en `fuera`)
  function punta(p, fuera) {
    fuera.x = p.x + Math.cos(p.ang) * p.largo; fuera.y = p.y + Math.sin(p.ang) * p.largo;
    return fuera;
  }
  const PUNTA = { x: 0, y: 0 };
  const objetivo = p => (p.pulsada && p.congelada <= 0 ? p.arriba : p.reposo);
  const seMueve = p => p.ang !== objetivo(p);
  // gira la pala h segundos hacia donde le toca; deja en p.w la velocidad angular de este subpaso
  function mueve(p, h, mesa, factorLenta) {
    const meta = objetivo(p), falta = meta - p.ang;
    if (falta === 0) { p.w = 0; return; }
    let vel = meta === p.arriba ? mesa.velocidadSube : mesa.velocidadBaja;
    if (p.lenta > 0) vel *= factorLenta;
    const paso = vel * h;
    if (Math.abs(falta) <= paso) { p.w = falta / h; p.ang = meta; return; }
    p.w = Math.sign(falta) * vel;
    p.ang += p.w * h;
  }
  // choca la bola con la pala; `fuerza` multiplica la velocidad que transmite (Pala de acero). Devuelve la velocidad con que se
  // acercaban (≥ 0) o -1 si no se tocan
  function choca(b, p, fuerza, rebote) {
    punta(p, PUNTA);
    const d2 = PB.geo.dist2Segmento(b.x, b.y, p.x, p.y, PUNTA.x, PUNTA.y), lim = b.r + p.grosor;
    if (d2 >= lim * lim) return -1;
    const cx = PB.geo.P.x, cy = PB.geo.P.y, w = p.w * fuerza;
    return PB.geo.rebota(b, cx, cy, p.grosor, -w * (cy - p.y), w * (cx - p.x), rebote);
  }
  // el punto medio de la pala en reposo (a donde apuntan el láser y el cubito del jefe)
  function medio(p, fuera) {
    fuera.x = p.x + Math.cos(p.reposo) * p.largo * 0.5; fuera.y = p.y + Math.sin(p.reposo) * p.largo * 0.5;
    return fuera;
  }
  return { crea, punta, objetivo, seMueve, mueve, choca, medio };
})();

;
// Fans of Pinball · dominio · PROGRESO: las mejoras permanentes de las criaturas (niveles 1 a 5 con fichas). Funciones puras: las cifras
// de una criatura a un nivel (daño 10, 12, 14, 16, 18 y su poder, que mejora en los niveles 3 y 5) y lo que cuesta subirla. Quien guarda
// la partida (adaptadores) guarda los niveles y las fichas; aquí solo se calcula.
'use strict';
PB.progreso = (() => {
  const enNivel = (valor, nivel) => (Array.isArray(valor) ? valor[nivel - 1] : valor);
  // las cifras de la criatura `id` a ese nivel: { poder, dano, cada, radio, danoPoder, espera, multiplicador, caida }
  function cifras(reglas, id, nivel = 1) {
    const c = reglas.criaturas.lista[id];
    if (!c) return PB.error('criatura_desconocida', { id });
    const n = Math.max(1, Math.min(reglas.progreso.nivelMaximo, nivel | 0));
    return PB.ok(PB.congela({
      id, nivel: n, poder: c.poder, dano: reglas.puntos.dano + reglas.progreso.danoPorNivel * (n - 1),
      cada: enNivel(c.cada, n), radio: enNivel(c.radio, n), danoPoder: c.dano, espera: enNivel(c.espera, n),
      multiplicador: c.multiplicador, caida: c.caida,
    }));
  }
  // fichas que cuesta pasar del nivel `nivel` al siguiente (null si ya está al máximo)
  const coste = (reglas, nivel) => (nivel >= reglas.progreso.nivelMaximo ? null : reglas.progreso.coste[nivel + 1]);
  // sube un nivel si llegan las fichas: PB.ok({ nivel, fichas }) con lo que queda, o un error con nombre
  function sube(reglas, nivel, fichas) {
    const precio = coste(reglas, nivel);
    if (precio === null) return PB.error('nivel_maximo', { nivel });
    if (fichas < precio) return PB.error('sin_fichas', { falta: precio - fichas });
    return PB.ok({ nivel: nivel + 1, fichas: fichas - precio });
  }
  return { cifras, coste, sube };
})();

;
// Fans of Pinball · dominio · MEJORAS de partida: qué 3 se ofrecen tras cada escalera (rareza al azar con semilla, sin repetir, sin pasar
// del tope de cada una, al menos una rara tras la sala tesoro o el jefe, la primera elección fija) y las cifras que dan las que se tienen.
'use strict';
PB.mejoras = (() => {
  const RARAS = new Set(['rara', 'epica']);
  const porId = reglas => Object.fromEntries(reglas.mejoras.lista.map(m => [m.id, m]));
  const cuantas = (tiene, id) => tiene[id] || 0;
  const disponibles = (reglas, tiene) => reglas.mejoras.lista.filter(m => cuantas(tiene, m.id) < reglas.mejoras.rarezas[m.rareza].max);
  function tiraRareza(reglas, azar) {
    let u = azar.uno();
    for (const [id, r] of Object.entries(reglas.mejoras.rarezas)) { if (u < r.probabilidad) return id; u -= r.probabilidad; }
    return 'comun';
  }
  function una(reglas, azar, libres, fuera) {
    const rareza = tiraRareza(reglas, azar), sinRepetir = libres.filter(m => !fuera.includes(m.id));
    const deEsa = sinRepetir.filter(m => m.rareza === rareza);
    return azar.elige(deEsa.length ? deEsa : sinRepetir).id;
  }
  // si toca, cambia la última por una rara o épica
  function garantiza(reglas, azar, libres, oferta) {
    const m = porId(reglas);
    if (!oferta.length || oferta.some(id => RARAS.has(m[id].rareza))) return;
    const raras = libres.filter(x => RARAS.has(x.rareza) && !oferta.includes(x.id));
    if (raras.length) oferta[oferta.length - 1] = azar.elige(raras).id;
  }
  // los ids que se ofrecen. opciones: { primera (la primera elección de la primera partida), garantiza (tras tesoro o jefe) }
  function ofrece(reglas, azar, tiene, opciones = {}) {
    const libres = disponibles(reglas, tiene);
    if (opciones.primera) return reglas.mejoras.primeraEleccion.filter(id => libres.some(m => m.id === id));
    const oferta = [];
    while (oferta.length < Math.min(reglas.mejoras.porEleccion, libres.length)) oferta.push(una(reglas, azar, libres, oferta));
    if (opciones.garantiza) garantiza(reglas, azar, libres, oferta);
    return oferta;
  }
  const veces = (tiene, id) => cuantas(tiene, id);
  // lo que dan juntas las mejoras que se tienen ({ id: veces })
  function cifras(reglas, tiene) {
    const m = porId(reglas), n = id => cuantas(tiene, id), si = (id, valor) => (n(id) ? valor : null);
    return {
      fuerzaPala: 1 + m.pala_acero.fuerza * n('pala_acero'),
      radio: 1 + m.bola_gorda.radio * n('bola_gorda'), dano: m.bola_gorda.dano * n('bola_gorda'),
      fichas: Math.pow(1 + m.iman_fichas.fichas, n('iman_fichas')),
      caos: Math.pow(1 + m.cafe_doble.caos, n('cafe_doble')),
      segCofre: m.horas_extra.cofre * n('horas_extra'), segEnemigo: m.horas_extra.enemigo * n('horas_extra'),
      escaleraMenos: m.escalera_expres.menos * n('escalera_expres'), escaleraMinimo: m.escalera_expres.minimo,
      critico: m.golpe_critico.probabilidad * n('golpe_critico'), criticoX: m.golpe_critico.multiplicador,
      rebote: si('rebote_explosivo', { cada: m.rebote_explosivo.cada, radio: m.rebote_explosivo.radio, dano: m.rebote_explosivo.dano * n('rebote_explosivo') }),
      estela: si('estela_fuego', { segundos: m.estela_fuego.segundos * n('estela_fuego'), dano: m.estela_fuego.dano, cada: m.estela_fuego.cada }),
      setasLocas: si('setas_locas', { chispas: m.setas_locas.chispas * n('setas_locas'), dano: m.setas_locas.dano, combo: m.setas_locas.combo }),
      salvavidas: n('salvavidas'), caosExtra: m.caos_largo.segundos * n('caos_largo'),
      perforante: n('perforante') > 0, cuartaBola: n('cuarta_bola') > 0,
    };
  }
  return { ofrece, cifras, veces, disponibles };
})();

;
// Fans of Pinball · dominio · SALAS: qué trae cada planta (la tabla de la curva, la sala tesoro, el jefe y la regla para seguir del sin
// fin) y el generador con semilla que coloca dianas (setas en el código), vasijas, cofres y enemigos SOLO en el centro libre de cada
// nivel, sin solaparse nunca con el decorado fijo (paredes, palas, máquinas de café, boca del ascensor, puerta de la tienda, salidas) ni
// entre sí (PB.mesa.libre). Las posiciones fijas de una plantilla que no quepan se cambian por una al azar que sí quepa. Cada sala trae
// además el estado de su decorado: luces de las máquinas (que se retiran en la planta del jefe) y rebotadores, y la persiana de la tienda.
'use strict';
PB.salas = (() => {
  const INTENTOS = 600;
  const esJefe = (pl, planta) => planta % pl.jefeCada === 0;
  // la fila de la curva para una planta (planta > 9: regla para seguir)
  function fila(reglas, planta) {
    const pl = reglas.plantas, sg = pl.seguir, ultima = pl.tabla.length;
    const extra = Math.max(0, planta - ultima);
    const vida = Math.pow(1 + sg.vidaPorPlanta, extra);
    if (esJefe(pl, planta)) {
      const vez = planta / pl.jefeCada;
      return { tipo: 'jefe', vasijas: 0, cofres: 0, enemigos: 0, escalera: 100, vida, jefeVida: reglas.puntos.cosas.jefe.vida * Math.pow(1 + sg.jefeVidaSube, vez - 1) };
    }
    if (planta <= ultima) { const f = pl.tabla[planta - 1]; return { ...f, tipo: f.tesoro ? 'tesoro' : 'normal', vida }; }
    if (planta % pl.tesoroCada === 0) return { ...pl.tabla[pl.tesoroCada - 1], tipo: 'tesoro', nuevo: null, vida };
    const enemigos = Math.min(sg.enemigosTope, pl.tabla[ultima - 1].enemigos + Math.floor(extra / sg.enemigosCada));
    return { ...pl.tabla[ultima - 1], enemigos, nuevo: null, tipo: 'normal', vida };
  }
  // los tipos de becario que ya han salido en esta planta
  function tipos(reglas, planta) {
    const pl = reglas.plantas, hasta = Math.min(planta, pl.tabla.length);
    return pl.tabla.slice(0, hasta).map(f => f.nuevo).filter(Boolean);
  }
  // segundos que da entrar en la escalera de esta planta
  function segundosEscalera(reglas, planta) {
    const sg = reglas.plantas.seguir, extra = Math.max(0, planta - reglas.plantas.tabla.length);
    return Math.max(sg.escaleraMinimo, reglas.reloj.escalera - Math.floor(extra / sg.escaleraBajaCada));
  }
  const CANDIDATOS = 40;
  // un sitio libre al azar dentro de la zona (null si no hay): de unos cuantos sitios libres al azar, el más bajo, para que las cosas se
  // apiñen como en una estantería y quepan más sin dejar huecos donde la bola se quede apoyada
  function sitio(mesa, zona, r, cosas, azar, hueco = mesa.reglas.margen) {
    let mejor = null;
    for (let i = 0, n = 0; i < INTENTOS && n < CANDIDATOS; i++) {
      const x = azar.entre(zona.x0, zona.x1), y = azar.entre(zona.y0, zona.y1);
      if (!PB.mesa.libre(mesa, x, y, r, cosas, hueco)) continue;
      n += 1;
      if (!mejor || y > mejor[1]) mejor = [x, y];
    }
    return mejor;
  }
  const OTRO = { arriba: 'abajo', abajo: 'arriba' };
  // un sitio libre en el nivel pedido o, si ya no cabe nada ahí (el de arriba es pequeño: lo llenan las máquinas de café), en el otro
  function sitioEn(mesa, zonas, nivel, r, cosas, azar, hueco = mesa.reglas.margen) {
    return sitio(mesa, zonas[nivel], r, cosas, azar, hueco) || sitio(mesa, zonas[OTRO[nivel]], r, cosas, azar, hueco);
  }
  // el sitio fijo si cabe; si no, uno al azar en el nivel del sitio fijo (o en el otro)
  function fijoOAzar(mesa, punto, r, cosas, azar) {
    if (punto && PB.mesa.libre(mesa, punto[0], punto[1], r, cosas, mesa.reglas.margen)) return punto;
    const nivel = punto ? PB.mesa.nivelDe(mesa.reglas, punto[1]) : 'arriba';
    return sitioEn(mesa, mesa.reglas.zonas, nivel, r, cosas, azar);
  }
  const nuevaCosa = (sala, datos) => ({ id: sala.siguienteId++, vivo: true, ...datos });
  function ponSetas(sala, mesa, reglas, plantilla, cosas, azar) {
    const r = reglas.plantas.radioSeta;
    for (const p of plantilla.abajo.concat(plantilla.arriba)) {
      const xy = fijoOAzar(mesa, p, r, cosas, azar);
      if (xy) { const s = nuevaCosa(sala, { tipo: 'seta', x: xy[0], y: xy[1], r }); sala.setas.push(s); cosas.push(s); }
    }
  }
  function rompible(sala, reglas, tipo, xy, cosas) {
    const c = reglas.puntos.cosas[tipo];
    const r = tipo === 'cofre' ? reglas.plantas.radioCofre : reglas.plantas.radioVasija;
    const o = nuevaCosa(sala, { tipo, x: xy[0], y: xy[1], r, vida: c.vida, vidaMax: c.vida });
    sala.rompibles.push(o); cosas.push(o);
  }
  // cofres: el primero en el camino de la rampa (nivel de abajo); el resto, arriba (espec.: «la mayoría de cofres» arriba)
  function ponCofres(sala, mesa, reglas, plantilla, n, cosas, azar) {
    const r = reglas.plantas.radioCofre;
    for (let i = 0; i < n; i++) {
      const xy = i === 0 ? fijoOAzar(mesa, plantilla.cofreRampa, r, cosas, azar) : sitioEn(mesa, mesa.reglas.zonas, 'arriba', r, cosas, azar);
      if (xy) rompible(sala, reglas, 'cofre', xy, cosas);
    }
  }
  // vasijas: en la planta 1 las tres primeras justo encima de las palas (primer minuto); el resto, mitad arriba y mitad abajo
  function ponVasijas(sala, mesa, reglas, n, cosas, azar) {
    const r = reglas.plantas.radioVasija, fijas = sala.planta === 1 ? mesa.reglas.primerasVasijas : [];
    for (let i = 0; i < n; i++) {
      const nivel = i % 2 ? 'abajo' : 'arriba';
      const xy = i < fijas.length ? fijoOAzar(mesa, fijas[i], r, cosas, azar) : sitioEn(mesa, mesa.reglas.zonas, nivel, r, cosas, azar);
      if (xy) rompible(sala, reglas, 'vasija', xy, cosas);
    }
  }
  // un becario del tipo dado en la zona de enemigos de ese nivel (null si no cabe)
  function enemigo(sala, mesa, reglas, tipo, nivel, vida, cosas, azar) {
    const re = reglas.enemigos, c = reglas.puntos.cosas[tipo];
    const xy = sitioEn(mesa, re.zonas, nivel, re.radio, cosas, azar, re.hueco);
    if (!xy) return null;
    nivel = PB.mesa.nivelDe(mesa.reglas, xy[1]);   // si no cabía en su nivel, anda por el otro
    const casco = Math.round((c.casco || 0) * vida);
    const o = nuevaCosa(sala, { tipo, nivel, x: xy[0], y: xy[1], r: re.radio, vida: Math.round(c.vida * vida), casco, cascoMax: casco, dir: azar.pasa(0.5) ? 1 : -1, reloj: 0 });
    o.vidaMax = o.vida;
    sala.enemigos.push(o); cosas.push(o);
    return o;
  }
  function ponEnemigos(sala, mesa, reglas, f, opciones, cosas, azar) {
    const n = Math.round(f.enemigos * (opciones.menosEnemigos ? 1 - reglas.plantas.ayuda : 1));
    const lista = tipos(reglas, sala.planta);
    for (let i = 0; i < n; i++) {
      const tipo = i === 0 && f.nuevo ? f.nuevo : azar.elige(lista);
      enemigo(sala, mesa, reglas, tipo, i % 2 ? 'abajo' : 'arriba', f.vida, cosas, azar);
    }
  }
  // la sala de una planta. opciones: { menosEnemigos } (ayuda que se adapta)
  function crea(reglas, mesa, planta, modo, azar, opciones = {}) {
    const f = fila(reglas, planta), pl = reglas.plantas;
    const iPlantilla = modo === 'historia' ? (planta - 1) % pl.plantillas.length : azar.entero(0, pl.plantillas.length - 1);
    const sala = { planta, tipo: f.tipo, plantilla: iPlantilla, rompibles: [], enemigos: [], setas: [], jefe: null, siguienteId: 1,
      umbral: f.escalera, vida: f.vida, total: 0, vencidos: 0, abierta: false, tiempo: 0, salvavidas: 0,
      maquinas: f.tipo === 'jefe' ? [] : mesa.maquinas.map(m => ({ ...m, tipo: 'maquina', luz: 0, espera: 0 })),   // en la del jefe se retiran
      rebotadores: mesa.reglas.rebotadores.map(r => ({ lado: r.lado, luz: 0, espera: 0 })), tienda: 'lista', avisoTienda: -99 };
    const cosas = [];
    if (f.tipo === 'jefe') { sala.jefe = PB.jefe.crea(reglas, f.jefeVida); cosas.push(sala.jefe, ...sala.jefe.cajas); }
    ponSetas(sala, mesa, reglas, pl.plantillas[iPlantilla], cosas, azar);
    ponVasijas(sala, mesa, reglas, f.vasijas, cosas, azar);
    ponCofres(sala, mesa, reglas, pl.plantillas[iPlantilla], f.cofres, cosas, azar);
    ponEnemigos(sala, mesa, reglas, f, opciones, cosas, azar);
    sala.total = sala.rompibles.length + sala.enemigos.length;
    return sala;
  }
  return { fila, tipos, segundosEscalera, crea, enemigo, esJefe };
})();

;
// Fans of Pinball · dominio · MARCADOR: el reloj único (lo que suma, lo que quita, el mínimo de las plantas protegidas y el fin por tiempo),
// los puntos y las fichas con el combo y el CAOS, y la barra de sala que abre la escalera. Trabaja sobre el estado `s` de la partida.
'use strict';
PB.marcador = (() => {
  const protegida = s => s.planta <= s.r.reloj.plantasProtegidas;
  // multiplicador de puntos del combo: ×(1 + combo/10), con tope
  function multiplicador(s) {
    const c = s.r.puntos.combo;
    return Math.min(c.tope, 1 + s.combo / c.divisor);
  }
  const doble = s => (s.caos.activo ? s.r.caos.multiplicador : 1);
  function sumaTiempo(s, segundos) { s.reloj += segundos; }
  // quita tiempo sin bajar del mínimo en las plantas protegidas; devuelve lo que quitó de verdad
  function quitaTiempo(s, segundos) {
    const suelo = protegida(s) ? Math.min(s.reloj, s.r.reloj.minimoProtegido) : 0;
    const antes = s.reloj;
    s.reloj = Math.max(suelo, s.reloj - segundos);
    return antes - s.reloj;
  }
  // el reloj corre; en las plantas protegidas se para en el mínimo; desde la planta 4, a 0 se acaba la partida
  function avanzaReloj(s, dt) {
    quitaTiempo(s, dt);
    if (s.reloj > 0 || protegida(s)) return;
    PB.emite(s, 'tiempo_fuera', { planta: s.planta });
    PB.partida.acaba(s, 'tiempo');
  }
  // un golpe a algo: sube el combo si llega a tiempo (n pasos), o lo empieza
  function golpe(s, n = 1) {
    s.combo = s.desdeGolpe <= s.r.puntos.combo.ventana ? s.combo + n : n - 1;
    s.desdeGolpe = 0;
    s.bolaTocaAlgo = true;
  }
  function pasaTiempoCombo(s, dt) {
    s.desdeGolpe += dt;
    if (s.desdeGolpe > s.r.puntos.combo.ventana) s.combo = 0;
  }
  // da los puntos, fichas y barra de CAOS de una cosa (fila de AJUSTES.puntos.cosas); devuelve { puntos, fichas }
  function premia(s, cosa) {
    const x2 = doble(s), puntos = Math.round(cosa.puntos * multiplicador(s) * x2), fichas = cosa.fichas * s.cif.fichas * x2;
    s.puntos += puntos; s.fichas += fichas;
    PB.caos.llena(s, cosa.caos || 0);
    return { puntos, fichas };
  }
  // una cosa de la sala menos: la barra de sala sube y, si llega al umbral, se abre la escalera
  function cuentaSala(s) {
    const sala = s.sala;
    sala.vencidos += 1;
    if (sala.abierta || sala.tipo === 'jefe' || sala.vencidos * 100 < sala.umbral * sala.total) return;
    abreEscalera(s);
  }
  function abreEscalera(s) {
    const e = s.r.mesa.escalera;
    s.sala.abierta = true;
    PB.emite(s, 'escalera_abierta', { x: (e.x0 + e.x1) / 2, y: e.fondo });
  }
  const barraSala = s => (s.sala.total ? s.sala.vencidos / s.sala.total : 0);
  return { protegida, multiplicador, sumaTiempo, quitaTiempo, avanzaReloj, golpe, pasaTiempoCombo, premia, cuentaSala, abreEscalera, barraSala };
})();

;
// Fans of Pinball · dominio · CAOS: la barra (100; ×1,5 en la planta 1; Café doble la llena antes; tras cada CAOS de una sala la
// siguiente pide un 20 % más) y el modo CAOS: el equipo entero sale de bola a la vez (y un clon con Cuarta bola), puntos y fichas ×2 y
// perder bolas no quita tiempo. Al acabar se queda la criatura activa o, si cayó, la bola más cerca de unas palas.
'use strict';
PB.caos = (() => {
  // la barra al empezar una sala: lo que pide vuelve a 100 (lo llenado se queda: no baja sola)
  function nuevaSala(s) { s.caos.veces = 0; s.caos.umbral = s.r.caos.barra; }
  function llena(s, cantidad) {
    const c = s.caos;
    if (c.activo || cantidad <= 0) return;
    c.barra += cantidad * (s.planta === 1 ? s.r.caos.primeraPlanta : 1) * s.cif.caos;
    if (c.barra >= c.umbral) empieza(s);
  }
  // las criaturas del equipo que no están ya de bola, más el clon de la activa con Cuarta bola
  function invitadas(s) {
    const enMesa = new Set(s.bolas.map(b => b.criatura));
    const lista = s.equipo.filter(c => !enMesa.has(c));
    if (s.cif.cuartaBola) lista.push(s.equipo[s.activa]);
    return lista;
  }
  // sale una bola nueva junto a la que ya está, con la velocidad girada (si la de la mesa está de viaje, viaja con ella)
  function saleJunto(s, origen, criatura, i) {
    const b = PB.bolas.crea(s, criatura);
    b.clon = s.bolas.some(x => x.criatura === criatura);
    const giro = (i % 2 ? 1 : -1) * (0.5 + 0.25 * i), c = Math.cos(giro), sn = Math.sin(giro);
    Object.assign(b, { x: origen.x, y: origen.y, vx: origen.vx * c - origen.vy * sn, vy: origen.vx * sn + origen.vy * c });
    if (origen.estado === 'viaje') b.estado = 'viaje', b.viaje = { ...origen.viaje };
    s.bolas.push(b);
  }
  function empieza(s) {
    const c = s.caos, origen = s.bolas.find(b => b.vivo);
    c.activo = true; c.quedan = s.r.caos.segundos + s.cif.caosExtra; c.duracion = c.quedan;
    let i = 0;
    for (const criatura of invitadas(s)) {
      if (!origen || s.bolas.length >= s.r.fisica.topeBolas) break;
      saleJunto(s, origen, criatura, i++);
    }
    PB.emite(s, 'caos_empieza', { segundos: c.quedan, bolas: s.bolas.length });
  }
  function paso(s, dt) {
    if (!s.caos.activo) return;
    s.caos.quedan -= dt;
    if (s.caos.quedan <= 0) acaba(s);
  }
  // la bola que se queda: la de la criatura activa, o la más cerca de unas palas
  function laQueQueda(s) {
    const vivas = s.bolas.filter(b => b.vivo);
    const activa = vivas.find(b => b.criatura === s.equipo[s.activa] && !b.clon);
    if (activa || !vivas.length) return activa || null;
    const cerca = b => Math.min(...s.palas.map(p => Math.hypot(b.x - p.x, b.y - p.y)));
    return vivas.reduce((a, b) => (cerca(b) < cerca(a) ? b : a));
  }
  // acaba el CAOS; `callado` lo acaba sin evento ni bola que se quede (al entrar en la escalera)
  function acaba(s, callado = false) {
    const c = s.caos, queda = callado ? null : laQueQueda(s);
    c.activo = false; c.quedan = 0; c.barra = 0; c.veces += 1;
    c.umbral = s.r.caos.barra * Math.pow(1 + s.r.caos.subePorCaos, c.veces);
    if (callado) return;
    for (const b of s.bolas) if (b !== queda) b.vivo = false;
    if (queda) { queda.clon = false; s.activa = s.equipo.indexOf(queda.criatura); } else PB.bolas.lanza(s, s.equipo[s.activa]);
    PB.emite(s, 'caos_acaba', { criatura: s.equipo[s.activa] });
  }
  return { nuevaSala, llena, empieza, paso, acaba };
})();

;
// Fans of Pinball · dominio · GOLPES: qué pasa cuando la bola (o una explosión) da a algo: el daño (10 y +2 por nivel de la criatura,
// Bola gorda, doble con golpe fuerte, crítico, triple con la emboscada del zorro), el casco del becario, las cajas y el núcleo del jefe,
// los premios (puntos, fichas, CAOS, tiempo) y la barra de sala. Las dianas (setas en el código) no tienen vida: dan puntos, combo y, con
// Dianas locas, chispas. Las máquinas de café y los rebotadores son decorado fijo: premian como mucho una vez cada `esperaGolpeFijo` s
// (apoyarse no da nada) y se encienden un momento (luz, para la pantalla).
'use strict';
PB.golpes = (() => {
  const SIN = { fuerte: false, critico: false };
  // el daño de un golpe de la bola `b` que va a velocidad `v`: { dano, fuerte, critico }
  function dano(s, b, v) {
    const fuerte = v >= s.r.fisica.golpeFuerte;
    let d = (b.cif.dano + s.cif.dano) * (fuerte ? s.r.puntos.fuerte : 1);
    const critico = s.cif.critico > 0 && s.az.pasa(s.cif.critico);
    if (critico) d *= s.cif.criticoX;
    if (b.oculta) d *= b.cif.multiplicador;
    return { dano: d, fuerte, critico };
  }
  const golpeEv = (s, o, d, g) => PB.emite(s, 'golpe', { x: o.x, y: o.y, objetivo: o.tipo, dano: d, fuerte: g.fuerte, critico: g.critico });
  function rompible(s, o, d, g) {
    o.vida -= d; golpeEv(s, o, d, g);
    if (o.vida > 0) return false;
    o.vivo = false;
    const p = PB.marcador.premia(s, s.r.puntos.cosas[o.tipo]);
    PB.emite(s, 'rompe', { x: o.x, y: o.y, clase: o.tipo, ...p });
    if (o.tipo === 'cofre') {
      const segundos = s.r.reloj.cofre + s.cif.segCofre;
      PB.marcador.sumaTiempo(s, segundos);
      PB.emite(s, 'cofre', { x: o.x, y: o.y, fichas: p.fichas, segundos });
    }
    PB.marcador.cuentaSala(s);
    return true;
  }
  // el casco se lleva el daño primero; el golpe fuerte lo quita de una vez
  function casco(s, o, d, g) {
    o.casco = g.fuerte ? 0 : Math.max(0, o.casco - d);
    golpeEv(s, o, d, g);
    return false;
  }
  function enemigo(s, o, d, g) {
    if (o.casco > 0) return casco(s, o, d, g);
    o.vida -= d; golpeEv(s, o, d, g);
    if (o.vida > 0) return false;
    o.vivo = false;
    const p = PB.marcador.premia(s, s.r.puntos.cosas[o.tipo]), segundos = s.r.reloj.enemigo + s.cif.segEnemigo;
    PB.marcador.sumaTiempo(s, segundos);
    PB.emite(s, 'enemigo_vencido', { x: o.x, y: o.y, clase: o.tipo, segundos, ...p });
    if (!o.llamado) PB.marcador.cuentaSala(s);
    return true;
  }
  function caja(s, o, d, g) {
    o.vida -= d; golpeEv(s, o, d, g);
    if (o.vida > 0) return false;
    o.vivo = false;
    PB.emite(s, 'rompe', { x: o.x, y: o.y, clase: 'caja', ...PB.marcador.premia(s, s.r.puntos.cosas.caja) });
    PB.jefe.cajaRota(s);
    return true;
  }
  // solo el núcleo abierto le quita vida; con él cerrado el golpe rebota sin daño
  function jefe(s, o, d, g) {
    if (o.nucleo <= 0) { golpeEv(s, o, 0, g); return false; }
    o.vida = Math.max(0, o.vida - d);
    PB.emite(s, 'jefe_golpe', { x: o.x, y: o.y, dano: d, vida: o.vida, vidaMax: o.vidaMax });
    return PB.jefe.herido(s);
  }
  const APLICA = { vasija: rompible, cofre: rompible, caja, jefe };
  // aplica `d` de daño a la cosa `o`; devuelve si la ha roto o vencido
  const aplica = (s, o, d, g = SIN) => (o.vivo ? (APLICA[o.tipo] || enemigo)(s, o, d, g) : false);
  // la bola `b` golpea la cosa `o` a velocidad `v`: devuelve si la atraviesa (la rompió y lleva Perforante)
  function toca(s, b, o, v) {
    const g = dano(s, b, v), emboscada = b.oculta;
    PB.marcador.golpe(s);
    b.sinTocar = 0; b.desdeToque = 0; b.oculta = false;
    const murio = aplica(s, o, g.dano, g);
    PB.poderes.alGolpear(s, b, o, g, murio, emboscada);
    return murio && s.cif.perforante;
  }
  // todo lo que tiene vida, para explosiones y chispas
  function blancos(s) {
    const j = s.sala.jefe, lista = s.sala.rompibles.concat(s.sala.enemigos);
    return j ? lista.concat(j.cajas, j) : lista;
  }
  function explota(s, x, y, radio, d, origen) {
    PB.emite(s, 'explosion', { x, y, radio, dano: d, origen });
    for (const o of blancos(s)) if (o.vivo && Math.hypot(o.x - x, o.y - y) < radio + o.r) aplica(s, o, d);
  }
  // Setas locas: chispas a las cosas más cercanas
  function chispas(s, x, y) {
    const m = s.cif.setasLocas, cerca = blancos(s).filter(o => o.vivo).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    for (const o of cerca.slice(0, m.chispas)) aplica(s, o, m.dano);
  }
  function seta(s, b, o) {
    const locas = s.cif.setasLocas;
    PB.marcador.golpe(s, 1 + (locas ? locas.combo : 0));
    b.sinTocar = 0; b.desdeToque = 0;
    const p = PB.marcador.premia(s, s.r.puntos.cosas.seta);
    PB.emite(s, 'seta', { x: o.x, y: o.y, puntos: p.puntos });
    if (locas) chispas(s, o.x, o.y);
  }
  const LUZ = 0.25;   // segundos que se ve encendida una máquina o un rebotador
  // un golpe a una pieza fija (máquina o rebotador, estado { luz, espera }): devuelve si cuenta (no está esperando)
  function fijo(s, b, o) {
    if (o.espera > 0) return false;
    o.espera = s.r.fisica.esperaGolpeFijo; o.luz = LUZ;
    b.sinTocar = 0; b.desdeToque = 0;
    return true;
  }
  // la máquina de café: rebota fuerte, suelta fichas y llena el CAOS (con Dianas locas, también chispas)
  function maquina(s, b, o) {
    if (!fijo(s, b, o)) return;
    const locas = s.cif.setasLocas;
    PB.marcador.golpe(s, 1 + (locas ? locas.combo : 0));
    const p = PB.marcador.premia(s, s.r.puntos.cosas.maquina);
    PB.emite(s, 'maquina', { x: o.x, y: o.y, id: o.id, puntos: p.puntos, fichas: p.fichas });
    if (locas) chispas(s, o.x, o.y);
  }
  // la patada de un rebotador (p: su pared, con el índice i del rebotador)
  function rebotador(s, b, p) {
    const o = s.sala.rebotadores[p.i];
    if (!fijo(s, b, o)) return;
    PB.marcador.golpe(s);
    const pr = PB.marcador.premia(s, s.r.puntos.cosas.rebotador);
    PB.emite(s, 'rebotador', { x: b.x, y: b.y, lado: o.lado, puntos: pr.puntos });
  }
  // las luces y esperas de las piezas fijas bajan con el tiempo
  function enfriaFijos(s, dt) {
    for (const o of s.sala.maquinas) { o.luz = Math.max(0, o.luz - dt); o.espera = Math.max(0, o.espera - dt); }
    for (const o of s.sala.rebotadores) { o.luz = Math.max(0, o.luz - dt); o.espera = Math.max(0, o.espera - dt); }
  }
  // la bola rompe en el aire un proyectil (cubito del jefe o café)
  function proyectil(s, o) {
    o.vivo = false;
    PB.emite(s, 'rompe', { x: o.x, y: o.y, clase: o.tipo, ...PB.marcador.premia(s, s.r.puntos.cosas[o.tipo]) });
  }
  return { dano, aplica, toca, explota, seta, maquina, rebotador, enfriaFijos, proyectil };
})();

;
// Fans of Pinball · dominio · TIENDA DE LOLA: el quiosco de arriba a la izquierda. Con la persiana subida y fichas de la partida para lo
// más barato, la bola entra por la puerta: la mesa se para (fase «comprando») y Lola ofrece 3 mejoras (sin pasar del tope de cada una) a
// cambio de fichas, con un precio por rareza (AJUSTES.tienda). Comprar aplica la mejora como en la elección normal; comprar o salir
// devuelve la bola a la mesa por la puerta y baja la persiana hasta la planta siguiente. Sin fichas, la puerta rebota y Lola avisa.
// Estado de la sala: sala.tienda = 'lista' | 'usada'. Trabaja sobre el estado `s` de la partida.
'use strict';
PB.tienda = (() => {
  const minimo = r => Math.min(...Object.values(r.tienda.precios));
  const precio = (r, id) => r.tienda.precios[r.mejoras.lista.find(m => m.id === id).rareza];
  const fichas = s => Math.floor(s.fichas);
  // ¿la bola puede entrar ahora? (persiana subida y fichas para lo más barato)
  const puedeEntrar = s => s.sala.tienda === 'lista' && fichas(s) >= minimo(s.r);
  // la bola entra: se esconde dentro y la mesa se para hasta comprar o salir
  function entra(s, b) {
    s.sala.tienda = 'usada';
    b.estado = 'tienda'; b.vx = 0; b.vy = 0;
    s.compra = { bola: b.id, oferta: PB.mejoras.ofrece(s.r, s.az, s.mejoras, {}).slice(0, s.r.tienda.ofrece) };
    s.fase = 'comprando';
    PB.emite(s, 'tienda_entra', { x: b.x, y: b.y, fichas: fichas(s) });
  }
  // la bola da en la puerta cerrada: aviso de «faltan fichas» (no más de uno cada `avisoCada` s; con la persiana bajada, nada)
  function avisa(s, b) {
    const sala = s.sala;
    if (sala.tienda !== 'lista' || sala.tiempo - sala.avisoTienda < s.r.tienda.avisoCada) return;
    sala.avisoTienda = sala.tiempo;
    PB.emite(s, 'tienda_sin_fichas', { x: b.x, y: b.y, faltan: minimo(s.r) - fichas(s) });
  }
  // la bola sale por la puerta hacia abajo y la mesa sigue
  function sale(s, mejora) {
    const b = s.bolas.find(x => x.id === s.compra.bola), t = s.r.mesa.tienda.sale;
    if (b) Object.assign(b, { estado: 'mesa', x: t.x, y: t.y, vx: t.vx, vy: t.vy, quieta: 0, sinTocar: 0 });
    s.compra = null; s.fase = 'jugando';
    PB.emite(s, 'tienda_sale', { x: t.x, y: t.y, mejora });
  }
  function salir(s) {
    if (s.fase !== 'comprando') return PB.error('no_toca', { fase: s.fase });
    sale(s, '');
    return PB.ok(null);
  }
  // compra la mejora i de la oferta: cobra, la aplica (las bolas en juego cambian de tamaño con Bola gorda) y sale
  function compra(s, i) {
    if (s.fase !== 'comprando') return PB.error('no_toca', { fase: s.fase });
    const id = s.compra.oferta[i];
    if (!id) return PB.error('indice', { i });
    const cuesta = precio(s.r, id);
    if (fichas(s) < cuesta) return PB.error('sin_fichas', { faltan: cuesta - fichas(s) });
    s.fichas -= cuesta;
    s.mejoras[id] = (s.mejoras[id] || 0) + 1;
    s.cif = PB.mejoras.cifras(s.r, s.mejoras);
    for (const b of s.bolas) b.r = s.r.fisica.radioBola * s.cif.radio;
    PB.emite(s, 'mejora', { mejora: id, nivel: s.mejoras[id] });
    PB.emite(s, 'tienda_compra', { mejora: id, precio: cuesta });
    sale(s, id);
    return PB.ok({ mejora: id, nivel: s.mejoras[id], precio: cuesta });
  }
  return { minimo, precio, puedeEntrar, entra, avisa, compra, salir };
})();

;
// Fans of Pinball · dominio · PODERES: lo que hace cada criatura mientras es la bola (salto del caos de CrazyBunny, dinamita de
// BoomBeaver, emboscada de SlyFox, bolsa de basura de JunkCoon) y las mejoras que dependen de los golpes (Rebote explosivo, Estela de
// fuego). Las cifras de la criatura según su nivel están en la bola (b.cif, de PB.progreso.cifras).
'use strict';
PB.poderes = (() => {
  const avisa = (s, b, poder, x = b.x, y = b.y) => PB.emite(s, 'poder', { criatura: b.criatura, poder, x, y });
  // cada cuántos golpes salta CrazyBunny, suelta basura JunkCoon y explota Rebote explosivo
  function cuenta(s, b) {
    const c = b.cif, rx = s.cif.rebote;
    if (c.poder === 'salto' && b.golpes % c.cada === 0) { avisa(s, b, 'salto'); PB.golpes.explota(s, b.x, b.y, c.radio, c.danoPoder, 'salto'); }
    if (c.poder === 'basura' && b.golpes % c.cada === 0) { avisa(s, b, 'basura'); PB.proyectiles.bolsa(s, b); }
    if (rx && b.golpes % rx.cada === 0) PB.golpes.explota(s, b.x, b.y, rx.radio, rx.dano, 'rebote');
  }
  function enciendeEstela(s, b) {
    b.estela = s.cif.estela.segundos; b.rastroT = 0; b.rastro.length = 0; b.quemados.clear();
  }
  // tras golpear la cosa `o` (g = { dano, fuerte, critico })
  function alGolpear(s, b, o, g, murio, emboscada) {
    if (b.dinamita) { b.dinamita = false; PB.golpes.explota(s, o.x, o.y, b.cif.radio, b.cif.danoPoder, 'dinamita'); }
    if (emboscada && murio) { b.oculta = true; avisa(s, b, 'emboscada'); }
    if (g.fuerte && s.cif.estela) enciendeEstela(s, b);
    b.golpes += 1;
    cuenta(s, b);
  }
  // BoomBeaver: tras un golpe fuerte de pala, lo siguiente que toca explota
  function golpeFuertePala(s, b) {
    if (b.cif.poder !== 'dinamita' || b.dinamita) return;
    b.dinamita = true; avisa(s, b, 'dinamita');
  }
  // SlyFox: sin tocar nada un rato, se esconde
  function emboscada(s, b, dt) {
    b.desdeToque += dt;
    if (b.cif.poder !== 'emboscada' || b.oculta || b.desdeToque < b.cif.espera) return;
    b.oculta = true; avisa(s, b, 'emboscada');
  }
  // la estela deja un punto cada poco y quema (una vez por estela) lo que toca alguno de sus puntos
  function estela(s, b, dt) {
    if (b.estela <= 0) return;
    const e = s.cif.estela;
    b.estela -= dt; b.rastroT += dt;
    if (b.rastroT >= e.cada) { b.rastroT = 0; b.rastro.push({ x: b.x, y: b.y }); }
    for (const o of s.sala.rompibles.concat(s.sala.enemigos)) quema(s, b, o, e.dano);
    if (b.estela <= 0) b.rastro.length = 0;
  }
  function quema(s, b, o, dano) {
    if (!o.vivo || b.quemados.has(o.id)) return;
    if (!b.rastro.some(p => Math.hypot(p.x - o.x, p.y - o.y) < o.r + 3)) return;
    b.quemados.add(o.id);
    PB.golpes.aplica(s, o, dano);
  }
  function paso(s, b, dt) { emboscada(s, b, dt); estela(s, b, dt); }
  return { alGolpear, golpeFuertePala, paso };
})();

;
// Fans of Pinball · dominio · PROYECTILES: lo que vuela por la mesa sin ser la bola: el café del becario cafetero (cae; si da en una pala
// de su nivel, esa pala va lenta), el cubito de hielo del jefe (va derecho a una pala y la congela) y la bolsa de basura de JunkCoon (cae
// y explota). La bola rompe el café y el cubito si los toca en el aire. No chocan con las paredes: son ligeros y se ven por encima.
'use strict';
PB.proyectiles = (() => {
  const P = { x: 0, y: 0 };
  function cafe(s, o) {
    const c = s.r.enemigos.cafe;
    s.cafes.push({ tipo: 'cafe', x: o.x, y: o.y + o.r + c.radio, r: c.radio, nivel: o.nivel, vivo: true });
  }
  function cubito(s, desde, pala) {
    const f = s.r.jefe.frio;
    s.cubitos.push({ tipo: 'cubito', x: desde.x, y: desde.y, r: f.radio, pala: pala.id, vivo: true });
  }
  function bolsa(s, b) {
    s.bolsas.push({ tipo: 'bolsa', x: b.x, y: b.y, vy: 0, t: 0, cif: b.cif, vivo: true });
  }
  // ¿el punto (x, y) con radio r toca la pala p?
  function tocaPala(p, x, y, r) {
    PB.palas.punta(p, P);
    const lim = p.grosor + r;
    return PB.geo.dist2Segmento(x, y, p.x, p.y, P.x, P.y) < lim * lim;
  }
  function pasoCafe(s, c, h) {
    const rc = s.r.enemigos.cafe;
    c.y += rc.velocidad * h;
    const pala = s.palas.find(p => p.nivel === c.nivel && tocaPala(p, c.x, c.y, c.r));
    if (pala) {
      c.vivo = false; pala.lenta = rc.lenta;
      PB.emite(s, 'pala_lenta', { pala: pala.id, x: c.x, y: c.y, segundos: rc.lenta });
    } else if (c.y > PB.mesa.nivel(s.r.mesa, c.nivel).y1) c.vivo = false;
  }
  function pasoCubito(s, c, h) {
    const f = s.r.jefe.frio, pala = s.palas.find(p => p.id === c.pala);
    PB.palas.medio(pala, P);
    const dx = P.x - c.x, dy = P.y - c.y, d = Math.hypot(dx, dy), paso = f.velocidad * h;
    if (d > paso) { c.x += dx / d * paso; c.y += dy / d * paso; return; }
    c.vivo = false; pala.congelada = f.congela;
    PB.emite(s, 'pala_congelada', { pala: pala.id, x: P.x, y: P.y, segundos: f.congela });
  }
  function pasoBolsa(s, c, h) {
    c.t += h; c.vy += s.r.fisica.gravedad * h; c.y += c.vy * h;
    if (c.t < c.cif.caida) return;
    c.vivo = false;
    PB.golpes.explota(s, c.x, c.y, c.cif.radio, c.cif.danoPoder, 'basura');
  }
  // la bola toca un café o un cubito en el aire: se rompe
  function rompeAlTocar(s, c) {
    if (c.vivo && s.bolas.some(b => b.vivo && b.estado === 'mesa' && PB.geo.toca(b, c.x, c.y, c.r))) PB.golpes.proyectil(s, c);
  }
  function paso(s, h) {
    for (const c of s.cafes) { rompeAlTocar(s, c); if (c.vivo) pasoCafe(s, c, h); }
    for (const c of s.cubitos) { rompeAlTocar(s, c); if (c.vivo) pasoCubito(s, c, h); }
    for (const c of s.bolsas) if (c.vivo) pasoBolsa(s, c, h);
  }
  const vuela = s => s.cubitos.some(c => c.vivo);
  return { cafe, cubito, bolsa, paso, vuela };
})();

;
// Fans of Pinball · dominio · ENEMIGOS: los becarios de Microblizz andan de lado a lado por su nivel y bajan poco a poco hacia la parte
// baja (siempre hay algo cerca de las palas). Nunca se meten en la bola, en otra cosa ni fuera de su zona: si algo les corta el paso, se
// dan la vuelta. El cafetero lanza un café cada 5 s; el fichador quita 1 s cada 4 s mientras vive.
'use strict';
PB.enemigos = (() => {
  // ¿hay algo en (x, y) que no deje pasar al enemigo `o`?
  // (sin crear listas: corre en cada paso)
  function choca(lista, o, x, y, hueco) {
    for (let i = 0; i < lista.length; i++) {
      const c = lista[i], dx = c.x - x, dy = c.y - y, lim = c.r + o.r + hueco;
      if (c !== o && c.vivo !== false && dx * dx + dy * dy < lim * lim) return true;
    }
    return false;
  }
  function ocupado(s, o, x, y) {
    const sala = s.sala, j = sala.jefe;
    if (choca(s.bolas, o, x, y, 1)) return true;
    for (const lista of [sala.enemigos, sala.rompibles, sala.setas, sala.maquinas]) if (choca(lista, o, x, y, 2)) return true;
    return Boolean(j) && (choca(j.cajas, o, x, y, 2) || (j.vivo && Math.hypot(j.x - x, j.y - y) < j.r + o.r + 2));
  }
  function dentro(s, o, x, y) {
    const z = s.r.enemigos.zonas[o.nivel];
    return x >= z.x0 && x <= z.x1 && y <= z.y1;
  }
  const puede = (s, o, x, y) => dentro(s, o, x, y) && !ocupado(s, o, x, y);
  function anda(s, o, h) {
    const re = s.r.enemigos, nx = o.x + o.dir * re.velocidad * h;
    o.vx = 0;
    if (puede(s, o, nx, o.y)) { o.x = nx; o.vx = o.dir * re.velocidad; } else o.dir = -o.dir;
    const ny = Math.min(o.y + re.bajada * h, re.zonas[o.nivel].y1);
    if (ny > o.y && puede(s, o, o.x, ny)) o.y = ny;
  }
  function cafetero(s, o, h) {
    o.reloj += h;
    if (o.reloj < s.r.enemigos.cafe.cada) return;
    o.reloj = 0;
    PB.proyectiles.cafe(s, o);
  }
  function fichador(s, o, h) {
    const f = s.r.reloj.fichador;
    o.reloj += h;
    if (o.reloj < f.cada) return;
    o.reloj -= f.cada;
    PB.emite(s, 'fichaje', { x: o.x, y: o.y, segundos: PB.marcador.quitaTiempo(s, f.quita) });
  }
  const PROPIO = { cafetero, fichador };
  function paso(s, h) {
    for (const o of s.sala.enemigos) {
      if (!o.vivo) continue;
      anda(s, o, h);
      if (PROPIO[o.tipo]) PROPIO[o.tipo](s, o, h);
    }
  }
  return { paso, ocupado };
})();

;
// Fans of Pinball · dominio · JEFE SurvivalBot (planta 10 y cada 10 del sin fin): 3 cajas de botín lo protegen; al romperlas se abre su
// núcleo 6 s (solo el núcleo le quita vida) y luego vuelven. Cada 10 s apunta un láser 1,5 s a UNA pala y dispara un cubito que la congela
// 3 s si llega (la bola lo rompe en el aire); nunca congela dos a la vez. Al 50 % llama a 2 becarios y dispara cada 7 s; al 25 % el
// núcleo se queda abierto y se mueve de lado a lado. Nunca se mete en la bola: si se la encuentra, se da la vuelta.
'use strict';
PB.jefe = (() => {
  const P = { x: 0, y: 0 };
  function crea(reglas, vida) {
    const j = reglas.jefe;
    const cajas = j.cajas.map(([dx, dy], i) => ({ id: -1 - i, tipo: 'caja', dx, dy, x: j.x + dx, y: j.y + dy, r: j.radioCaja,
      vida: reglas.puntos.cosas.caja.vida, vidaMax: reglas.puntos.cosas.caja.vida, vivo: true }));
    return { id: 0, tipo: 'jefe', x: j.x, y: j.y, r: j.radio, vx: 0, vida: Math.round(vida), vidaMax: Math.round(vida), vivo: true,
      nucleo: 0, cajas, cuenta: 0, apunta: null, aviso: 0, rabia: false, movil: false, dir: 1 };
  }
  const tocaBola = (s, x, y, r) => s.bolas.some(b => b.vivo && b.estado === 'mesa' && Math.hypot(b.x - x, b.y - y) < b.r + r + 1);
  // las cajas vuelven cuando se cierra el núcleo (cada una, cuando no tiene la bola encima)
  function vuelvenCajas(s, j) {
    for (const c of j.cajas) {
      if (c.vivo || tocaBola(s, c.x, c.y, c.r)) continue;
      c.vivo = true; c.vida = c.vidaMax;
    }
  }
  function cajaRota(s) {
    const j = s.sala.jefe;
    if (j.movil || j.cajas.some(c => c.vivo)) return;
    j.nucleo = s.r.jefe.nucleo;
    PB.emite(s, 'jefe_nucleo', { x: j.x, y: j.y, segundos: j.nucleo });
  }
  function nucleo(s, j, h) {
    if (j.movil || j.nucleo <= 0) return;
    j.nucleo -= h;
    if (j.nucleo <= 0) j.nucleo = 0;
  }
  // al 25 %: de lado a lado (las cajas, rotas, ya no vuelven)
  function mueve(s, j, h) {
    const rj = s.r.jefe, nx = j.x + j.dir * rj.velocidad * h;
    j.vx = 0;
    const estorba = s.sala.enemigos.some(e => e.vivo && Math.hypot(e.x - nx, e.y - j.y) < e.r + j.r + 2);
    if (nx < rj.xMin || nx > rj.xMax || estorba || tocaBola(s, nx, j.y, j.r)) { j.dir = -j.dir; return; }
    j.x = nx; j.vx = j.dir * rj.velocidad;
    for (const c of j.cajas) { c.x = j.x + c.dx; c.y = j.y + c.dy; }
  }
  // la pala a la que apunta: una de las del nivel de la bola, nunca una ya congelada
  function eligePala(s) {
    const b = s.bolas.find(x => x.vivo && x.estado === 'mesa');
    const nivel = b ? PB.mesa.nivelDe(s.r.mesa, b.y) : 'arriba';
    return s.az.elige(s.palas.filter(p => p.nivel === nivel && p.congelada <= 0));
  }
  function apunta(s, j) {
    const pala = eligePala(s);
    if (!pala) return;
    j.apunta = pala.id; j.aviso = s.r.jefe.frio.aviso; j.cuenta = 0;
    PB.palas.medio(pala, P);
    PB.emite(s, 'jefe_aviso', { pala: pala.id, x: P.x, y: P.y, segundos: j.aviso });
  }
  function frio(s, j, h) {
    const f = s.r.jefe.frio;
    if (j.apunta) {
      j.aviso -= h;
      if (j.aviso <= 0) { PB.proyectiles.cubito(s, j, s.palas.find(p => p.id === j.apunta)); j.apunta = null; }
      return;
    }
    const libre = !PB.proyectiles.vuela(s) && s.palas.every(p => p.congelada <= 0);
    j.cuenta = libre ? j.cuenta + h : j.cuenta;
    if (j.cuenta >= (j.rabia ? f.cadaRabia : f.cada)) apunta(s, j);
  }
  function paso(s, h) {
    const j = s.sala.jefe;
    if (!j || !j.vivo) return;
    nucleo(s, j, h);
    if (j.nucleo <= 0 && !j.movil) vuelvenCajas(s, j);
    if (j.movil) mueve(s, j, h);
    frio(s, j, h);
  }
  function llama(s, j) {
    let n = 0;
    for (let i = 0; i < s.r.jefe.llama; i++) {
      const o = PB.salas.enemigo(s.sala, s.mesa, s.r, 'becario', 'arriba', s.sala.vida, PB.jefe.cosas(s), s.az);
      if (o) { o.llamado = true; n += 1; }
    }
    PB.emite(s, 'jefe_llama', { x: j.x, y: j.y, cuantos: n });
  }
  // lo que ya ocupa sitio en la sala (para poner a los becarios que llama)
  const cosas = s => [s.sala.jefe, ...s.sala.jefe.cajas, ...s.sala.setas, ...s.sala.enemigos, ...s.bolas.filter(b => b.vivo)];
  // tras quitarle vida: rabia al 50 %, movimiento al 25 %, vencido a 0. Devuelve si está vencido
  function herido(s) {
    const j = s.sala.jefe, rj = s.r.jefe;
    if (!j.rabia && j.vida <= j.vidaMax * rj.rabia) { j.rabia = true; llama(s, j); }
    if (!j.movil && j.vida <= j.vidaMax * rj.movil) { j.movil = true; j.nucleo = 1; for (const c of j.cajas) c.vivo = false; }
    if (j.vida > 0) return false;
    vencido(s, j);
    return true;
  }
  function vencido(s, j) {
    const u = s.r.jefe.ultimoGolpe;
    j.vivo = false; j.apunta = null;
    for (const c of s.cubitos) c.vivo = false;
    const p = PB.marcador.premia(s, s.r.puntos.cosas.jefe);
    PB.emite(s, 'jefe_vencido', { x: j.x, y: j.y, ...p, camaraLenta: u.camaraLenta, factor: u.factor });
    PB.partida.jefeVencido(s);
  }
  return { crea, paso, cajaRota, herido, cosas };
})();

;
// Fans of Pinball · dominio · BOLAS: la bola es la criatura. Crearla con sus cifras, lanzarla por el canal (o subirla por la rampa) en un
// viaje sin choques hasta su salida en el nivel de arriba (la del lanzador o la bandeja de la fotocopiadora, con su premio), perderla por el hueco de abajo (salvabolas, Salvavidas, CAOS o −8 s y la siguiente
// criatura) y vigilar que no se quede parada ni rebotando sin tocar nada (empujón).
'use strict';
PB.bolas = (() => {
  function crea(s, criatura) {
    const cif = PB.progreso.cifras(s.r, criatura, s.niveles[criatura] || 1).valor;
    return {
      id: s.siguienteBola++, criatura, cif, vivo: true, estado: 'mesa', viaje: null, clon: false,
      x: 0, y: 0, vx: 0, vy: 0, r: s.r.fisica.radioBola * s.cif.radio, ang: 0,
      quieta: 0, sinTocar: 0, desdeToque: 0, golpes: 0, atrapada: false, tocoMarco: -99,
      oculta: false, dinamita: false, estela: 0, rastroT: 0, rastro: [], quemados: new Set(),
    };
  }
  // pone la bola de viaje por un camino ({ camino, segundos, salida, premio }) hasta su salida de arriba
  function viaja(b, ruta) {
    b.estado = 'viaje'; b.viaje = { camino: ruta.camino, segundos: ruta.segundos, t: 0, salida: ruta.salida, premio: ruta.premio || null };
    b.x = ruta.camino[0][0]; b.y = ruta.camino[0][1]; b.vx = 0; b.vy = 0;
  }
  // una bola nueva de esa criatura sale por el lanzador
  function lanza(s, criatura) {
    const b = crea(s, criatura);
    viaja(b, s.r.mesa.lanzador);
    s.bolas.push(b);
    return b;
  }
  function llega(s, b) {
    const sa = b.viaje.salida, premio = b.viaje.premio;
    Object.assign(b, { estado: 'mesa', viaje: null, x: sa.x, y: sa.y, vx: sa.vx, vy: sa.vy, quieta: 0, sinTocar: 0 });
    if (!premio) return;
    const p = PB.marcador.premia(s, s.r.puntos.cosas[premio]);
    PB.emite(s, 'fotocopia', { x: sa.x, y: sa.y, ...p });
  }
  // avanza el viaje (posición a lo largo del camino) y la deja en la mesa al llegar
  function pasoViaje(s, b, dt) {
    const v = b.viaje, [a, z] = v.camino;
    v.t += dt;
    const f = Math.min(1, v.t / v.segundos);
    b.x = a[0] + (z[0] - a[0]) * f; b.y = a[1] + (z[1] - a[1]) * f;
    if (f >= 1) llega(s, b);
  }
  const vivas = s => s.bolas.filter(b => b.vivo);
  function siguiente(s) {
    s.activa = (s.activa + 1) % s.equipo.length;
    return s.equipo[s.activa];
  }
  // en el CAOS perder una bola no cuesta nada; si no queda ninguna, sale la siguiente criatura
  function pierdeEnCaos(s, b) {
    b.vivo = false;
    const otra = vivas(s).length ? null : siguiente(s);
    if (otra) lanza(s, otra);
    PB.emite(s, 'bola_perdida', { x: b.x, y: b.y, criatura: b.criatura, segundos: 0, siguiente: otra });
  }
  function salva(s, b) {
    if (s.sala.tiempo < s.r.reloj.salvabolas) {
      viaja(b, s.r.mesa.lanzador);
      PB.emite(s, 'salvabolas', { x: b.x, y: b.y, clase: 'salvabolas' });
      return true;
    }
    if (s.sala.salvavidas >= s.cif.salvavidas) return false;
    s.sala.salvavidas += 1;
    const sv = s.r.mesa.salvavidas;
    Object.assign(b, { x: sv.x, y: sv.y, vx: 0, vy: sv.vy });
    PB.emite(s, 'salvabolas', { x: b.x, y: b.y, clase: 'salvavidas' });
    return true;
  }
  // la bola se ha colado entre las palas de abajo
  function pierde(s, b) {
    if (s.caos.activo) return pierdeEnCaos(s, b);
    if (salva(s, b)) return;
    b.vivo = false; s.combo = 0;
    const segundos = PB.marcador.quitaTiempo(s, s.r.reloj.perderBola), otra = siguiente(s);
    lanza(s, otra);
    PB.emite(s, 'bola_perdida', { x: b.x, y: b.y, criatura: b.criatura, segundos, siguiente: otra });
  }
  function empuja(s, b, vx, vy, motivo) {
    b.vx += vx; b.vy += vy; b.quieta = 0; b.sinTocar = 0;
    PB.geo.limita(b, s.r.fisica.velocidadMaxima);
    PB.emite(s, 'empujon', { x: b.x, y: b.y, motivo });
  }
  // parada 3 s (y no atrapada con la pala) o 10 s sin tocar nada: empujón
  function vigila(s, b, dt) {
    const f = s.r.fisica, lenta = PB.geo.rapidez(b) < f.quieta.velocidad;
    b.quieta = lenta && !b.atrapada ? b.quieta + dt : 0;
    b.sinTocar = b.atrapada ? 0 : b.sinTocar + dt;
    if (b.quieta >= f.quieta.segundos) empuja(s, b, s.az.entre(-0.3, 0.3) * f.quieta.empujon, -f.quieta.empujon, 'quieta');
    else if (b.sinTocar >= f.sinTocar.segundos) empuja(s, b, (s.r.mesa.ancho / 2 - b.x) * 2, -f.sinTocar.empujon, 'sin_tocar');
  }
  return { crea, viaja, lanza, pasoViaje, pierde, vigila, vivas };
})();

;
// Fans of Pinball · dominio · FÍSICA: un paso de la mesa partido en subpasos para que nada se atraviese (MOVIL.md, apartado 2): en cada
// subpaso la bola avanza como mucho medio radio y cada pala gira como mucho unos 3 grados. Orden de choques en cada subpaso: dianas y
// máquinas de café (rebotan con empujón), cosas con vida (rompibles, enemigos, jefe y sus cajas), palas y, al final, las paredes (pasadas
// hasta que no quede ninguna solapada: la pared siempre gana; la cara de dentro de los rebotadores da patada; las puertas del ascensor y
// de la tienda solo cierran a veces). Después, los sensores: el hueco de abajo (bola perdida), la boca de la rampa (viaje a la
// fotocopiadora), la puerta de la tienda de Lola y el ascensor abierto.
'use strict';
PB.fisica = (() => {
  const PASADAS = 8;
  function subpasos(s, dt) {
    const f = s.r.fisica;
    let n = 1;
    for (const b of s.bolas) if (b.vivo && b.estado === 'mesa') n = Math.max(n, Math.ceil(PB.geo.rapidez(b) * dt / (b.r * f.avanceSubpaso)));
    if (s.palas.some(PB.palas.seMueve)) n = Math.max(n, Math.ceil(s.r.mesa.velocidadSube * dt / f.giroSubpaso));
    return Math.min(n, f.maxSubpasos);
  }
  function mueve(s, b, h) {
    b.vy += s.r.fisica.gravedad * h;
    PB.geo.limita(b, s.r.fisica.velocidadMaxima);
    b.x += b.vx * h; b.y += b.vy * h; b.ang += b.vx / b.r * h;
  }
  // un círculo fijo que rebota con empujón hacia fuera (diana o máquina de café); devuelve si lo ha tocado
  function empuja(b, o, rebote, impulso) {
    if (!PB.geo.toca(b, o.x, o.y, o.r)) return false;
    PB.geo.rebota(b, o.x, o.y, o.r, 0, 0, rebote);
    b.vx += PB.geo.N.x * impulso; b.vy += PB.geo.N.y * impulso;
    return true;
  }
  function seta(s, b, o) {
    const f = s.r.fisica;
    if (empuja(b, o, f.rebote.seta, f.impulsoSeta)) PB.golpes.seta(s, b, o);
  }
  function maquina(s, b, o) {
    const f = s.r.fisica;
    if (empuja(b, o, f.rebote.maquina, f.impulsoMaquina)) PB.golpes.maquina(s, b, o);
  }
  // una cosa con vida: golpe (si llega con fuerza) y rebote (salvo si la rompe con Perforante)
  function golpea(s, b, o, rebote) {
    if (!o.vivo || !PB.geo.toca(b, o.x, o.y, o.r)) return;
    const vcx = o.vx || 0, imp = PB.geo.impacto(b, o.x, o.y, vcx, 0);
    const atraviesa = imp >= s.r.fisica.impactoMinimo && PB.golpes.toca(s, b, o, PB.geo.rapidez(b));
    if (!atraviesa) PB.geo.rebota(b, o.x, o.y, o.r, vcx, 0, rebote);
  }
  function cosas(s, b) {
    const sala = s.sala, rb = s.r.fisica.rebote, j = sala.jefe;
    for (const o of sala.setas) seta(s, b, o);
    for (const o of sala.maquinas) maquina(s, b, o);
    for (const o of sala.enemigos) golpea(s, b, o, rb.enemigo);
    for (const o of sala.rompibles) golpea(s, b, o, rb.rompible);
    if (!j) return;
    for (const o of j.cajas) golpea(s, b, o, rb.rompible);
    golpea(s, b, j, rb.jefe);
  }
  function golpePala(s, b, p) {
    PB.geo.limita(b, s.r.fisica.velocidadMaxima);
    const v = PB.geo.rapidez(b);
    b.sinTocar = 0;
    PB.emite(s, 'pala', { pala: p.id, x: b.x, y: b.y, fuerza: v });
    if (v >= s.r.fisica.golpeFuerte) PB.poderes.golpeFuertePala(s, b);
  }
  function palas(s, b) {
    const f = s.r.fisica;
    for (const p of s.palas) {
      const imp = PB.palas.choca(b, p, s.cif.fuerzaPala, f.rebote.pala);
      if (imp < 0) continue;
      if (p.pulsada && p.w === 0) b.atrapada = true;
      if (p.w !== 0 && imp >= f.impactoMinimo) golpePala(s, b, p);
    }
  }
  // la cara de dentro del rebotador: patada hacia fuera si la bola llega con algo de fuerza
  function patada(s, b, p, llega) {
    const k = s.r.fisica.impulsoRebotador;
    if (llega < k.minimo) return;
    b.vx += PB.geo.N.x * k.fuerza; b.vy += PB.geo.N.y * k.fuerza;
    PB.golpes.rebotador(s, b, p);
  }
  // devuelve si ha tenido que sacar la bola
  function pared(s, b, p, rebote) {
    if (PB.geo.dist2Segmento(b.x, b.y, p.ax, p.ay, p.bx, p.by) >= b.r * b.r) return false;
    const llega = PB.geo.rebota(b, PB.geo.P.x, PB.geo.P.y, 0, 0, 0, p.tipo === 'rebotador' ? s.r.fisica.rebote.rebotador : rebote);
    if (p.tipo === 'marco') b.tocoMarco = s.sala.tiempo;
    else if (p.tipo === 'rebotador') patada(s, b, p, llega);
    return true;
  }
  // la puerta de la tienda cierra si no se puede entrar: con la persiana bajada, o sin fichas (y entonces Lola avisa)
  function puertaTienda(s, b, e) {
    if (PB.tienda.puedeEntrar(s) || !pared(s, b, s.mesa.puertaTienda, e)) return false;
    PB.tienda.avisa(s, b);
    return true;
  }
  function pasada(s, b, e) {
    let saca = false;
    for (const p of s.mesa.paredes) saca = pared(s, b, p, e) || saca;
    saca = puertaTienda(s, b, e) || saca;
    return (!s.sala.abierta && pared(s, b, s.mesa.puerta, e)) || saca;
  }
  // pasadas hasta que ninguna pared tenga que sacarla (en una esquina estrecha hacen falta varias)
  function paredes(s, b) {
    const e = s.r.fisica.rebote.pared;
    for (let i = 0; i < PASADAS && pasada(s, b, e); i++);
  }
  const entre = (b, z) => b.y < z.entra && b.x > z.x0 && b.x < z.x1;
  function sensores(s, b) {
    const m = s.r.mesa, ra = m.rampa;
    if (b.y > m.desague) return PB.bolas.pierde(s, b);
    if (b.x > ra.x0 && b.y > ra.y0 && b.y < ra.y1) {
      PB.emite(s, 'rampa', { x: b.x, y: b.y });
      return PB.bolas.viaja(b, ra);
    }
    if (entre(b, m.tienda) && PB.tienda.puedeEntrar(s)) return PB.tienda.entra(s, b);
    if (s.sala.abierta && entre(b, m.escalera)) PB.partida.entraEscalera(s, b);
  }
  function subpaso(s, b, h) {
    mueve(s, b, h);
    cosas(s, b);
    palas(s, b);
    paredes(s, b);
    PB.geo.limita(b, s.r.fisica.velocidadMaxima);
    if (s.fase === 'jugando') sensores(s, b);
  }
  // un paso de física de dt segundos: palas y bolas a la vez, subpaso a subpaso
  function paso(s, dt) {
    const n = subpasos(s, dt), h = dt / n, factor = s.r.enemigos.cafe.factor;
    PB.golpes.enfriaFijos(s, dt);
    for (const b of s.bolas) b.atrapada = false;
    for (let i = 0; i < n && s.fase === 'jugando'; i++) {
      for (const p of s.palas) PB.palas.mueve(p, h, s.r.mesa, factor);
      for (const b of s.bolas) if (b.vivo && b.estado === 'mesa' && s.fase === 'jugando') subpaso(s, b, h);
    }
  }
  return { paso, subpasos };
})();

;
// Fans of Pinball · dominio · FOTO: todo lo que hay que pintar, en un objeto plano que se RELLENA en cada llamada (no se crea: sin basura
// en el bucle, MOVIL.md apartado 3). Vale hasta la siguiente llamada; quien quiera guardarlo, que lo copie. Unidades del mundo (x de 0 a
// 180, y de 0 arriba a 640 abajo), segundos y radianes. Los campos, en fija() y en las copias de abajo.
'use strict';
PB.foto = (() => {
  const FOTOS = new WeakMap();
  // copia en `destino` los vivos de `fuente`, reutilizando sus objetos
  function rellenaLista(destino, fuente, copia) {
    let n = 0;
    for (const o of fuente) if (o.vivo !== false) destino[n] = copia(destino[n] || {}, o), n++;
    destino.length = n;
    return destino;
  }
  function bola(d, b) {
    d.id = b.id; d.criatura = b.criatura; d.x = b.x; d.y = b.y; d.r = b.r; d.angulo = b.ang; d.vx = b.vx; d.vy = b.vy;
    d.viajando = b.estado !== 'mesa'; d.enTienda = b.estado === 'tienda'; d.espera = b.estado === 'viaje' && b.viaje.t === 0;
    d.atrapada = b.atrapada; d.oculta = b.oculta; d.dinamita = b.dinamita; d.clon = b.clon; d.estela = b.estela > 0; d.rastro = b.rastro;
    return d;
  }
  function pala(d, p) {
    d.id = p.id; d.nivel = p.nivel; d.lado = p.lado; d.x = p.x; d.y = p.y; d.largo = p.largo; d.grosor = p.grosor;
    d.angulo = p.ang; d.pulsada = p.pulsada; d.congelada = p.congelada; d.lenta = p.lenta;
    return d;
  }
  function cosa(d, o) {
    d.id = o.id; d.tipo = o.tipo; d.x = o.x; d.y = o.y; d.r = o.r; d.vida = o.vida; d.vidaMax = o.vidaMax;
    return d;
  }
  const fijo = (d, o) => Object.assign(d, { id: o.id, x: o.x, y: o.y, r: o.r, encendida: o.luz > 0 });
  const rebotador = (d, o) => Object.assign(d, { lado: o.lado, encendida: o.luz > 0 });
  const enemigo = (d, o) => Object.assign(cosa(d, o), { casco: o.casco, cascoMax: o.cascoMax, dir: o.dir });
  const punto = (d, o) => Object.assign(d, { tipo: o.tipo, x: o.x, y: o.y, r: o.r || 0, pala: o.pala || null });
  function jefe(f, j) {
    if (!j) { f.jefe = null; return; }
    const d = f.jefe || (f.jefe = { cajas: [], laser: null });
    Object.assign(d, { x: j.x, y: j.y, r: j.r, vida: j.vida, vidaMax: j.vidaMax, vivo: j.vivo, abierto: j.nucleo > 0, nucleo: j.movil ? null : j.nucleo,
      movil: j.movil, rabia: j.rabia, laser: j.apunta ? { pala: j.apunta, segundos: j.aviso } : null });
    rellenaLista(d.cajas, j.cajas, cosa);
  }
  // lo que no cambia en toda la partida
  function fija(s) {
    const m = s.r.mesa;
    return { mundo: { ancho: m.ancho, alto: m.alto, niveles: m.niveles }, paredes: s.mesa.paredes, puerta: s.mesa.puerta,
      escalera: { ...m.escalera, abierta: false }, rampa: m.rampa, lanzador: m.lanzador, desague: m.desague,
      equipo: s.equipo, bolas: [], palas: [], rompibles: [], setas: [], maquinas: [], rebotadores: [], enemigos: [], cafes: [], cubitos: [],
      bolsas: [], jefe: null, caos: {}, sala: {}, oferta: [], tienda: { ...m.tienda, estado: 'lista', puede: false, oferta: [] } };
  }
  function marcador(f, s) {
    const rr = s.r.reloj, sala = s.sala, fs = f.sala, c = f.caos;
    f.fase = s.fase; f.modo = s.modo; f.planta = s.planta; f.reloj = s.reloj; f.puntos = s.puntos; f.fichas = Math.floor(s.fichas);
    f.relojParado = PB.marcador.protegida(s) && s.reloj <= rr.minimoProtegido; f.combo = s.combo; f.multiplicador = PB.marcador.multiplicador(s);
    f.criatura = s.equipo[s.activa]; f.mejoras = s.mejoras; f.barajar = s.barajar; f.resultado = s.resultado;
    c.barra = s.caos.barra; c.umbral = s.caos.umbral; c.activo = s.caos.activo; c.quedan = s.caos.quedan; c.duracion = s.caos.duracion;
    fs.tipo = sala.tipo; fs.tiempo = sala.tiempo; fs.barra = PB.marcador.barraSala(s); fs.umbral = sala.umbral / 100;
    fs.abierta = sala.abierta; fs.salvabolas = sala.tiempo < rr.salvabolas;
    f.escalera.abierta = sala.abierta;
    f.tienda.estado = sala.tienda; f.tienda.puede = PB.tienda.puedeEntrar(s);
  }
  function oferta(f, s) {
    const lista = s.r.mejoras.lista;
    f.oferta.length = 0;
    for (const id of s.oferta) {
      const m = lista.find(x => x.id === id);
      f.oferta.push({ id, nombre: m.nombre, texto: m.texto, rareza: m.rareza, tiene: s.mejoras[id] || 0 });
    }
  }
  // lo que ofrece Lola en la tienda, con su precio (solo mientras se compra)
  function tienda(f, s) {
    const lista = s.r.mejoras.lista, o = f.tienda.oferta;
    o.length = 0;
    if (!s.compra) return;
    for (const id of s.compra.oferta) {
      const m = lista.find(x => x.id === id);
      o.push({ id, nombre: m.nombre, texto: m.texto, rareza: m.rareza, tiene: s.mejoras[id] || 0, precio: PB.tienda.precio(s.r, id) });
    }
  }
  function rellena(s) {
    let f = FOTOS.get(s);
    if (!f) { f = fija(s); FOTOS.set(s, f); }
    marcador(f, s);
    rellenaLista(f.bolas, s.bolas, bola);
    rellenaLista(f.palas, s.palas, pala);
    rellenaLista(f.rompibles, s.sala.rompibles, cosa);
    rellenaLista(f.setas, s.sala.setas, cosa);
    rellenaLista(f.maquinas, s.sala.maquinas, fijo);
    rellenaLista(f.rebotadores, s.sala.rebotadores, rebotador);
    rellenaLista(f.enemigos, s.sala.enemigos, enemigo);
    rellenaLista(f.cafes, s.cafes, punto);
    rellenaLista(f.cubitos, s.cubitos, punto);
    rellenaLista(f.bolsas, s.bolsas, punto);
    jefe(f, s.sala.jefe);
    if (s.fase === 'eligiendo' || f.oferta.length) oferta(f, s);
    if (s.compra || f.tienda.oferta.length) tienda(f, s);
    return f;
  }
  return { rellena };
})();

;
// Fans of Pinball · dominio · PARTIDA: PB.Partida.nueva(reglas, opciones) da una partida con paso(dt, entrada), eligeMejora(i),
// baraja(), compra(i), salTienda() y foto(). Une las piezas del dominio: salas y plantas, reloj, ascensor (escalera en el código),
// tienda de Lola, mejoras, CAOS, bolas, enemigos, jefe y física. Fases: jugando → (ascensor) cayendo_de_planta → eligiendo → (mejora)
// jugando…, jugando ⇄ comprando (la bola en la tienda) y fin (reloj a 0 desde la planta 4, o victoria en la historia).
// paso() devuelve los eventos desde el paso anterior (también los de eligeMejora); la lista vale hasta la siguiente llamada.
'use strict';
PB.partida = (() => {
  const MODOS = ['historia', 'sinfin'];
  // el estado inicial; opciones ya comprobadas
  function estado(reglas, o) {
    const s = {
      r: reglas, az: PB.azar(o.semilla), modo: o.modo, planta: o.planta || 1, reloj: o.reloj ?? reglas.reloj.inicial,
      puntos: 0, fichas: 0, combo: 0, desdeGolpe: 99, bolaTocaAlgo: false,
      caos: { barra: 0, umbral: reglas.caos.barra, veces: 0, activo: false, quedan: 0, duracion: 0 },
      fase: 'jugando', tFase: 0, sala: null, bolas: [], cafes: [], cubitos: [], bolsas: [], siguienteBola: 1,
      equipo: o.equipo.slice(), activa: 0, niveles: { ...(o.niveles || {}) }, mejoras: {}, cif: PB.mejoras.cifras(reglas, {}),
      oferta: [], barajar: reglas.mejoras.barajarGratis, primera: Boolean(o.primeraPartida), yaEligio: false, garantiza: false,
      menosEnemigos: Boolean(o.menosEnemigos), resultado: null, ev: [], evOtra: [], compra: null,
      mesa: PB.mesa.crea(reglas), palas: reglas.mesa.palas.map(PB.palas.crea),
    };
    return s;
  }
  function empiezaSala(s) {
    const sala = PB.salas.crea(s.r, s.mesa, s.planta, s.modo, s.az, { menosEnemigos: s.menosEnemigos });
    if (sala.tipo !== 'jefe') sala.umbral = Math.max(Math.min(sala.umbral, s.cif.escaleraMinimo), sala.umbral - s.cif.escaleraMenos);
    else s.reloj = Math.max(s.reloj, s.r.reloj.jefeMinimo);
    s.sala = sala;
    PB.caos.nuevaSala(s);
    for (const p of s.palas) { p.congelada = 0; p.lenta = 0; p.ang = p.reposo; p.w = 0; }
    s.bolas.length = 0; s.cafes.length = 0; s.cubitos.length = 0; s.bolsas.length = 0;
    PB.bolas.lanza(s, s.equipo[s.activa]);
    s.fase = 'jugando';
    PB.emite(s, 'sala_empieza', { planta: s.planta, clase: sala.tipo, reloj: s.reloj });
    if (sala.tipo !== 'jefe' && sala.total === 0) PB.marcador.abreEscalera(s);
  }
  function acaba(s, resultado) {
    s.fase = 'fin'; s.resultado = resultado; s.caos.activo = false;
    PB.emite(s, 'fin', { resultado, planta: s.planta, puntos: s.puntos, fichas: Math.floor(s.fichas) });
  }
  // la bola entra por el ascensor abierto: tiempo, puntos, «¡por los pelos!» y a bajar de planta
  function entraEscalera(s, b) {
    const rr = s.r.reloj, sala = s.sala, c = s.r.puntos.cosas.escalera, pl = rr.porLosPelos;
    const pelos = s.reloj <= pl.quedan || sala.tiempo - b.tocoMarco <= pl.marco, expres = sala.tiempo < rr.expres.antesDe;
    const segundos = PB.salas.segundosEscalera(s.r, s.planta) + (expres ? rr.expres.segundos : 0);
    const puntos = c.puntos * s.planta, fichas = c.fichas * s.cif.fichas;
    if (s.caos.activo) PB.caos.acaba(s, true);
    s.reloj += segundos; s.puntos += puntos; s.fichas += fichas;
    s.garantiza = sala.tipo !== 'normal';
    s.planta += 1;
    PB.emite(s, 'escalera_entra', { x: b.x, y: b.y, segundos, puntos, fichas, expres, planta: s.planta });
    if (pelos) PB.emite(s, 'por_los_pelos', { x: b.x, y: b.y, camaraLenta: pl.camaraLenta, factor: pl.factor });
    s.bolas.length = 0; s.cafes.length = 0; s.cubitos.length = 0; s.bolsas.length = 0;
    s.fase = 'cayendo_de_planta'; s.tFase = rr.cayendo;
    s.oferta = PB.mejoras.ofrece(s.r, s.az, s.mejoras, { primera: s.primera && !s.yaEligio, garantiza: s.garantiza });
  }
  // la historia acaba con el primer SurvivalBot; en el sin fin se abre la escalera
  function jefeVencido(s) {
    if (s.modo === 'historia' && s.planta >= s.r.plantas.historia.plantas) return acaba(s, 'victoria');
    PB.marcador.abreEscalera(s);
  }
  const vivos = o => o.vivo !== false;
  function compacta(lista) {
    if (lista.every(vivos)) return;
    let n = 0;
    for (const o of lista) if (o.vivo !== false) lista[n++] = o;
    lista.length = n;
  }
  function limpia(s) {
    compacta(s.bolas); compacta(s.cafes); compacta(s.cubitos); compacta(s.bolsas); compacta(s.sala.rompibles); compacta(s.sala.enemigos);
  }
  function palas(s, entrada, dt) {
    for (const p of s.palas) {
      p.pulsada = Boolean(p.lado === 'izquierda' ? entrada.izquierda : entrada.derecha);
      p.congelada = Math.max(0, p.congelada - dt); p.lenta = Math.max(0, p.lenta - dt);
    }
  }
  function bolas(s, dt) {
    for (const b of s.bolas) if (b.vivo && b.estado === 'viaje') PB.bolas.pasoViaje(s, b, dt);
  }
  function despues(s, dt) {
    for (const b of s.bolas) {
      if (!b.vivo || b.estado !== 'mesa') continue;
      PB.poderes.paso(s, b, dt);
      PB.bolas.vigila(s, b, dt);
    }
  }
  function juega(s, dt, entrada) {
    s.sala.tiempo += dt;
    palas(s, entrada, dt);
    PB.marcador.avanzaReloj(s, dt);
    if (s.fase !== 'jugando') return;
    PB.marcador.pasaTiempoCombo(s, dt);
    PB.caos.paso(s, dt);
    PB.enemigos.paso(s, dt);
    PB.jefe.paso(s, dt);
    PB.proyectiles.paso(s, dt);
    bolas(s, dt);
    PB.fisica.paso(s, dt);
    if (s.fase === 'jugando') despues(s, dt);
    limpia(s);
  }
  function cae(s, dt) {
    s.tFase -= dt;
    if (s.tFase > 0) return;
    if (s.oferta.length) s.fase = 'eligiendo'; else empiezaSala(s);
  }
  function paso(s, dt, entrada) {
    if (s.fase === 'jugando') juega(s, dt, entrada || {});
    else if (s.fase === 'cayendo_de_planta') cae(s, dt);
    const fuera = s.ev;
    s.ev = s.evOtra; s.ev.length = 0; s.evOtra = fuera;
    return fuera;
  }
  function eligeMejora(s, i) {
    if (s.fase !== 'eligiendo') return PB.error('no_toca', { fase: s.fase });
    const id = s.oferta[i];
    if (!id) return PB.error('indice', { i });
    s.mejoras[id] = (s.mejoras[id] || 0) + 1;
    s.cif = PB.mejoras.cifras(s.r, s.mejoras); s.yaEligio = true; s.oferta = [];
    PB.emite(s, 'mejora', { mejora: id, nivel: s.mejoras[id] });
    empiezaSala(s);
    return PB.ok({ mejora: id, nivel: s.mejoras[id] });
  }
  function baraja(s) {
    if (s.fase !== 'eligiendo') return PB.error('no_toca', { fase: s.fase });
    if (s.barajar <= 0) return PB.error('sin_barajar');
    s.barajar -= 1;
    s.oferta = PB.mejoras.ofrece(s.r, s.az, s.mejoras, { garantiza: s.garantiza });
    return PB.ok(s.oferta.slice());
  }
  // comprueba las opciones: { semilla, modo, equipo, niveles, primeraPartida, menosEnemigos, planta, reloj }
  function revisa(reglas, o) {
    if (!Number.isFinite(o.semilla)) return PB.error('sin_semilla');
    if (!MODOS.includes(o.modo)) return PB.error('modo_desconocido', { modo: o.modo });
    if (!o.equipo.length || o.equipo.some(c => !reglas.criaturas.lista[c])) return PB.error('equipo_no_vale', { equipo: o.equipo });
    if (o.planta !== undefined && !(Number.isInteger(o.planta) && o.planta >= 1)) return PB.error('planta_no_vale', { planta: o.planta });
    return PB.ok(o);
  }
  return { estado, empiezaSala, acaba, entraEscalera, jefeVencido, paso, eligeMejora, baraja, revisa };
})();

PB.Partida = {
  // una partida nueva lista para jugar (la bola ya sale por el lanzador). opciones.planta y opciones.reloj solo para pruebas
  nueva(reglas, opciones = {}) {
    const o = { modo: 'historia', equipo: reglas.criaturas.equipo, semilla: 1, ...opciones };
    const r = PB.partida.revisa(reglas, o);
    if (!r.ok) return r;
    const s = PB.partida.estado(reglas, o);
    PB.partida.empiezaSala(s);
    return PB.ok({
      paso: (dt, entrada) => PB.partida.paso(s, dt, entrada),
      eligeMejora: i => PB.partida.eligeMejora(s, i),
      baraja: () => PB.partida.baraja(s),
      compra: i => PB.tienda.compra(s, i),
      salTienda: () => PB.tienda.salir(s),
      foto: () => PB.foto.rellena(s),
      get fase() { return s.fase; },
      // el estado por dentro: SOLO para los tests y el panel DEV (preparar escenarios); la pantalla usa foto()
      estadoInterno: () => s,
    });
  },
};

;
// Fans of Pinball · aplicación · BUCLE de paso fijo (MOVIL.md, apartado 2): la física avanza siempre a pasos iguales de 1/240 s y el
// pintado va aparte, a lo que dé la pantalla. fotograma(ms) da los pasos que tocan y pinta una vez con `alfa` (la parte de paso que falta,
// de 0 a 1) para suavizar. Tope de pasos por cuadro (unos 100 ms de física); un salto mayor de 250 ms pausa. La cámara lenta y el parón
// de golpe dan MENOS TIEMPO a la física sin cambiar el tamaño del paso. No pide la hora ni lee los dedos: se los pasan.
'use strict';
PB.creaBucle = ({ reglas, entrada, paso, pinta, alPausar = () => {} }) => {
  const PASO = 1 / reglas.pasosPorSegundo, TOPE = reglas.maxPasosPorFotograma, SALTO = reglas.saltoMaximoMs;
  let antes = null, debe = 0, pasos = 0, enPausa = false, parado = 0;
  const lenta = { quedan: 0, factor: 1 };
  const da = e => { paso(PASO, e); pasos += 1; };
  // segundos de física que tocan por `real` segundos de reloj (descontando parón y cámara lenta)
  function tiempoFisica(real) {
    const come = Math.min(parado, real);
    parado -= come; real -= come;
    const despacio = Math.min(lenta.quedan, real);
    lenta.quedan -= despacio;
    return despacio * lenta.factor + (real - despacio);
  }
  function avanzaTiempo(dtMs) {
    if (dtMs > SALTO) { enPausa = true; debe = 0; alPausar('salto'); return; }
    debe = Math.min(debe + tiempoFisica(dtMs / 1000), PASO * TOPE);
    for (; debe >= PASO - 1e-9; debe = Math.max(0, debe - PASO)) da(entrada());
  }
  return {
    get pasos() { return pasos; },
    get enPausa() { return enPausa; },
    get lenta() { return lenta.quedan > 0; },
    fotograma(ms) {
      const dtMs = antes === null ? 0 : Math.max(0, ms - antes);
      antes = ms;
      if (!enPausa) avanzaTiempo(dtMs);
      pinta(enPausa ? 0 : debe / PASO, dtMs / 1000);
    },
    // pasos a mano, todos con la misma entrada ({ izquierda, derecha }); para pruebas
    avanza(n, e = { izquierda: false, derecha: false }) { for (let i = 0; i < n; i++) da(e); },
    // cámara lenta: `segundos` reales a `factor` de velocidad (0,3 = 30 %)
    camaraLenta(segundos, factor) { lenta.quedan = segundos; lenta.factor = factor; },
    // parón de golpe: la física se para estos milisegundos (se suman si llegan varios, con tope de 150 ms: espec.)
    paron(ms) { parado = Math.min(0.15, parado + ms / 1000); },
    pausa() { enPausa = true; debe = 0; },
    reanuda() { enPausa = false; antes = null; },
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
// Fans Of · RETOS PARA JUEGOS LIGEROS: misiones diarias, semanales y logros sin oro, gemas ni pase de core.
// El SISTEMA es común (qué misiones salen cada día, cómo se cuentan los avisos, qué está listo para cobrar);
// el juego pone sus DATOS y sus FIRMAS (dónde guarda, cómo paga, qué día es). Las pantallas son del juego.
// Uso:  const RETOS_X = RETOSL.crear({ save: () => SAVE, guardar, pagar, diarias, semanales, logros, nDiarias: 3, nSemanales: 2 });
//   save()          el objeto de la partida del juego (se guarda tal cual en la nube); aquí se usa su campo `retos`
//   guardar()       guarda la partida (y avisa a la cuenta) tras cada cambio
//   pagar(r, tipo)  entrega el premio r (el juego sabe en qué moneda); tipo: 'diaria' | 'semanal' | 'logro'
//   diarias, semanales   [{ id, txt, goal, ev, r }]: cada día/semana salen n de la lista, las mismas para todo el mundo
//   logros               [{ id, txt, goal, ev, r }]: se miden contra el total de toda la vida de ese evento
// El juego avisa de lo que pasa con evento(ev, n) (suma) o maximo(ev, n) (se queda con el mayor). Para el resto de reglas del
// proyecto (textos en español con tr(), monedas ganada/comprada) ver docs/guia/core/retos.md.
// Nota: retos.js (el de Rumble, TD y Survivors) no usa esto todavía; su migración está en docs/decisiones/023.
'use strict';
const RETOSL = (() => {
  const dosCifras = n => String(n).padStart(2, '0');
  const diaDe = d => d.getFullYear() + '-' + dosCifras(d.getMonth() + 1) + '-' + dosCifras(d.getDate());
  function lunesDe(d) { const atras = (d.getDay() + 6) % 7; return diaDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() - atras)); }
  function semillaDe(texto) { let h = 7; for (const ch of texto) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
  function azar(semilla) { let a = semilla >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // n misiones de la lista, siempre las mismas para la misma clave (el día o la semana)
  function sortea(lista, n, clave) {
    const R = azar(semillaDe(clave)), resto = lista.slice(), salen = [];
    while (salen.length < n && resto.length) salen.push(resto.splice(Math.floor(R() * resto.length), 1)[0]);
    return salen.map(m => ({ id: m.id, prog: 0, cobrada: false }));
  }

  function crear(cfg) {
    const nD = cfg.nDiarias || 3, nS = cfg.nSemanales || 2;
    const hoy = cfg.hoy || (() => new Date());
    function datos() {
      const s = cfg.save(); if (!s.retos) s.retos = { dia: null, semana: null, total: {}, logros: {} };
      return s.retos;
    }
    // renueva las listas cuando cambia el día o la semana (o si la lista de datos cambió)
    function repasa() {
      const r = datos(), ahora = hoy(), dia = diaDe(ahora), sem = lunesDe(ahora);
      const cambioD = !r.dia || r.dia.clave !== dia || r.dia.lista.length !== Math.min(nD, cfg.diarias.length) || r.dia.lista.some(m => !cfg.diarias.some(x => x.id === m.id));
      const cambioS = !r.semana || r.semana.clave !== sem || r.semana.lista.length !== Math.min(nS, cfg.semanales.length) || r.semana.lista.some(m => !cfg.semanales.some(x => x.id === m.id));
      if (cambioD) r.dia = { clave: dia, lista: sortea(cfg.diarias, nD, 'd' + dia) };
      if (cambioS) r.semana = { clave: sem, lista: sortea(cfg.semanales, nS, 'w' + sem) };
      if (cambioD || cambioS) cfg.guardar();
      return r;
    }
    const defDe = (p, id) => (p === 'l' ? cfg.logros : p === 'd' ? cfg.diarias : cfg.semanales).find(x => x.id === id);

    // el juego avisa de lo que pasa: suma n a las misiones de ese evento y al total de toda la vida
    function evento(ev, n) {
      n = n === undefined ? 1 : n; if (!(n > 0)) return;
      const r = repasa();
      for (const lista of [r.dia.lista, r.semana.lista]) {
        const p = lista === r.dia.lista ? 'd' : 's';
        for (const m of lista) { const d = defDe(p, m.id); if (d && d.ev === ev && !m.cobrada) m.prog = Math.min(d.goal, m.prog + n); }
      }
      r.total[ev] = (r.total[ev] || 0) + n; cfg.guardar();
    }
    // como evento, pero para lo que se mide por el mejor valor (el rango más alto alcanzado)
    function maximo(ev, n) {
      const r = repasa(); if (!(n > (r.total[ev] || 0))) return;
      r.total[ev] = n; cfg.guardar();
    }

    // lo que enseña la pantalla: [{ id, txt, goal, prog, r, listo, cobrada }]
    function lista(p) {
      const r = repasa();
      if (p === 'l') return cfg.logros.map(d => { const prog = Math.min(d.goal, r.total[d.ev] || 0); return { id: d.id, txt: d.txt, goal: d.goal, prog, r: d.r, listo: prog >= d.goal, cobrada: !!r.logros[d.id] }; });
      const mias = p === 'd' ? r.dia.lista : r.semana.lista;
      return mias.map(m => { const d = defDe(p, m.id); return { id: m.id, txt: d.txt, goal: d.goal, prog: m.prog, r: d.r, listo: m.prog >= d.goal, cobrada: m.cobrada }; });
    }
    function cobrar(p, id) {
      const r = repasa(), d = defDe(p, id); if (!d) return false;
      if (p === 'l') { if (r.logros[id] || (r.total[d.ev] || 0) < d.goal) return false; r.logros[id] = 1; }
      else { const m = (p === 'd' ? r.dia.lista : r.semana.lista).find(x => x.id === id); if (!m || m.cobrada || m.prog < d.goal) return false; m.cobrada = true; }
      cfg.pagar(d.r, p === 'l' ? 'logro' : p === 'd' ? 'diaria' : 'semanal'); cfg.guardar(); return true;
    }
    // cuántos premios esperan en cada lista (para el globo del botón)
    function listos(p) { return lista(p).filter(x => x.listo && !x.cobrada).length; }
    function listosTodos() { return listos('d') + listos('s') + listos('l'); }
    return { evento, maximo, lista, cobrar, listos, listosTodos };
  }
  return { crear };
})();

;
// Fans of Pinball · aplicación · GUARDADO: el formato de la partida guardada (con versión) y su comprobación. desdeJson(reglas, json) da
// PB.ok(datos) con una copia limpia, o PB.error con el campo que no vale: una partida guardada rota NO se carga a medias (se empieza de
// cero y la sesión lo dice). Los datos son un objeto plano que la sesión guarda tal cual:
//   { version, fichas, niveles: { criatura: 1..5 }, desbloqueadas: [ids], equipo: [3 ids], historia: { superada, mejorPlanta },
//     sinfinAbierto, record: { planta, puntos }, semana: { clave, planta, puntos }, racha: { dia, dias }, diaPrimera, partidas,
//     partidasHistoria, cortas, retos (los de RETOSL de core), opciones: { sonido, vibracion } }
'use strict';
PB.Guardado = (() => {
  const esCifra = n => Number.isFinite(n) && n >= 0;
  const esTexto = t => typeof t === 'string';
  function nuevo(reglas) {
    const equipo = reglas.criaturas.equipo.slice(), niveles = {};
    for (const id of Object.keys(reglas.criaturas.lista)) niveles[id] = 1;
    return {
      version: reglas.vida.version, fichas: 0, niveles, desbloqueadas: equipo.slice(), equipo,
      historia: { superada: false, mejorPlanta: 0 }, sinfinAbierto: false, record: { planta: 0, puntos: 0 },
      semana: { clave: '', planta: 0, puntos: 0 }, racha: { dia: '', dias: 0 }, diaPrimera: '', partidas: 0, partidasHistoria: 0,
      cortas: 0, retos: null, opciones: { sonido: true, vibracion: true },
    };
  }
  // cada comprobación: [campo, (datos, reglas) => vale]
  const lista = c => Array.isArray(c);
  const ids = (reglas, l) => lista(l) && l.every(id => Boolean(reglas.criaturas.lista[id]));
  const marca = m => m && esCifra(m.planta) && esCifra(m.puntos);
  function nivelesValen(reglas, n) {
    if (!n || typeof n !== 'object') return false;
    return Object.keys(n).every(id => reglas.criaturas.lista[id] && Number.isInteger(n[id]) && n[id] >= 1 && n[id] <= reglas.progreso.nivelMaximo);
  }
  const REGLAS = [
    ['version', (d, r) => d.version === r.vida.version],
    ['fichas', d => esCifra(d.fichas)],
    ['niveles', (d, r) => nivelesValen(r, d.niveles)],
    ['desbloqueadas', (d, r) => ids(r, d.desbloqueadas) && d.desbloqueadas.length > 0],
    ['equipo', (d, r) => ids(r, d.equipo) && d.equipo.length === r.criaturas.equipo.length && d.equipo.every(id => d.desbloqueadas.includes(id))],
    ['historia', d => d.historia && typeof d.historia.superada === 'boolean' && esCifra(d.historia.mejorPlanta)],
    ['sinfinAbierto', d => typeof d.sinfinAbierto === 'boolean'],
    ['record', d => marca(d.record)],
    ['semana', d => marca(d.semana) && esTexto(d.semana.clave)],
    ['racha', d => d.racha && esTexto(d.racha.dia) && esCifra(d.racha.dias)],
    ['contadores', d => esTexto(d.diaPrimera) && esCifra(d.partidas) && esCifra(d.partidasHistoria) && esCifra(d.cortas)],
    ['retos', d => d.retos === null || typeof d.retos === 'object'],
    ['opciones', d => d.opciones && typeof d.opciones.sonido === 'boolean' && typeof d.opciones.vibracion === 'boolean'],
  ];
  function desdeJson(reglas, json) {
    if (!json || typeof json !== 'object') return PB.error('guardado_no_vale', { campo: 'todo' });
    const mal = REGLAS.find(([, vale]) => !vale(json, reglas));
    if (mal) return PB.error('guardado_no_vale', { campo: mal[0] });
    const datos = JSON.parse(JSON.stringify(json));
    datos.niveles = { ...nuevo(reglas).niveles, ...datos.niveles };   // una criatura nueva en los ajustes empieza en el nivel 1
    return PB.ok(datos);
  }
  return { nuevo, desdeJson };
})();

;
// Fans of Pinball · aplicación · SESIÓN: los datos guardados (PB.Guardado) y la ÚNICA puerta para guardarlos, como TN.creaSesion de Tiny.
// Los casos de uso piden sesion.datos, cambian lo suyo y llaman a sesion.guarda(). Puerto que recibe:
//   almacen: { carga() → json | null, guarda(json) → bool }
// Sin partida guardada, o con una que no vale, se empieza de cero: `empezoDeCero` y `descartada` (el error) lo dicen.
'use strict';
PB.creaSesion = ({ reglas, almacen }) => {
  const guardado = almacen.carga();
  const r = guardado ? PB.Guardado.desdeJson(reglas, guardado) : null;
  let datos = r && r.ok ? r.valor : PB.Guardado.nuevo(reglas);
  return {
    get datos() { return datos; },
    empezoDeCero: !(r && r.ok),
    descartada: r && !r.ok ? r : null,
    guarda() { return almacen.guarda(datos); },
    // empezar de cero (panel DEV)
    reinicia() { datos = PB.Guardado.nuevo(reglas); return almacen.guarda(datos); },
  };
};

;
// Fans of Pinball · aplicación · DIARIO: lo que va por días (PROTOTIPO.md, «Motivos para volver»): la racha de días (un premio al día;
// un día perdido la deja como estaba menos un día, no a cero), la primera partida del día (fichas ×2) y las 3 misiones del día, que
// cuenta el sistema común de core (RETOSL, core/js/sistema/retos-ligero.js) con los datos de AJUSTES.vida. El día es el del calendario
// del jugador. Puertos: { reglas, sesion, reloj: { ahora() → ms } }.
'use strict';
PB.calendario = (() => {
  const dos = n => String(n).padStart(2, '0');
  const dia = d => d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate());
  // días enteros entre dos claves 'AAAA-MM-DD' (b - a)
  function entre(a, b) {
    const n = t => { const [y, m, d] = t.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
    return n(b) - n(a);
  }
  const lunes = d => dia(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7));
  // milisegundos hasta el lunes que viene a las 00:00 (cuando cierra la semana)
  const hastaLunes = d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7 + 7).getTime() - d.getTime();
  return { dia, entre, lunes, hastaLunes };
})();

PB.creaDiario = ({ reglas, sesion, reloj }) => {
  const V = reglas.vida, ahora = () => new Date(reloj.ahora()), hoy = () => PB.calendario.dia(ahora());
  const retos = RETOSL.crear({
    save: () => sesion.datos, guardar: () => sesion.guarda(), pagar: r => { sesion.datos.fichas += r; },
    diarias: V.misiones, semanales: [], logros: [], nDiarias: V.misionesPorDia, nSemanales: 0, hoy: ahora,
  });
  // la racha que tendría hoy: +1 si ayer jugó, la de antes menos los días perdidos (mínimo 1) si no
  function rachaDeHoy() {
    const r = sesion.datos.racha;
    if (!r.dia) return 1;
    const pasan = PB.calendario.entre(r.dia, hoy());
    if (pasan <= 0) return r.dias;
    return pasan === 1 ? r.dias + 1 : Math.max(1, r.dias - (pasan - 1));
  }
  const premio = dias => V.racha[(dias - 1) % V.racha.length];
  return {
    get rachaDisponible() { return sesion.datos.racha.dia !== hoy(); },
    // lo que enseña el menú: { dias (los de hoy si cobra), premio, disponible }
    racha() { const dias = rachaDeHoy(); return { dias, premio: premio(dias), disponible: this.rachaDisponible, cofre: (dias - 1) % V.racha.length === V.racha.length - 1 }; },
    // cobra el premio de hoy: ok({ dias, fichas }) o error('racha_cobrada')
    cobraRacha() {
      if (!this.rachaDisponible) return PB.error('racha_cobrada');
      const dias = rachaDeHoy(), fichas = premio(dias);
      sesion.datos.racha = { dia: hoy(), dias };
      sesion.datos.fichas += fichas;
      sesion.guarda();
      return PB.ok({ dias, fichas });
    },
    get esPrimeraDelDia() { return sesion.datos.diaPrimera !== hoy(); },
    marcaPrimera() { sesion.datos.diaPrimera = hoy(); },
    misiones: () => retos.lista('d'),
    // apunta lo hecho en una partida ({ ev: cuántos }) y cobra las misiones que se cumplan: [{ id, txt, r }]
    apunta(cuenta) {
      for (const ev of Object.keys(cuenta)) if (cuenta[ev] > 0) retos.evento(ev, cuenta[ev]);
      const cobradas = [];
      for (const m of retos.lista('d')) if (m.listo && !m.cobrada && retos.cobrar('d', m.id)) cobradas.push({ id: m.id, txt: m.txt, r: m.r });
      return cobradas;
    },
    claveSemana: () => PB.calendario.lunes(ahora()),
    hastaLunes: () => PB.calendario.hastaLunes(ahora()),
  };
};

;
// Fans of Pinball · aplicación · CASOS DE USO fuera de la mesa: empezar una partida (historia o sin fin, con la primera partida y la
// ayuda que se adapta), terminarla (fichas, ×2 de la primera del día, récord y «te faltaron», historia superada y su premio, misiones),
// subir de nivel a una criatura y elegir líder. Todo pasa por la sesión (la única que guarda). Puertos:
//   { reglas, sesion, reloj: { semilla() }, diario (PB.creaDiario), clasificacion: { envia(resultado) } }
'use strict';
PB.creaCasos = ({ reglas, sesion, reloj, diario, clasificacion }) => {
  const V = reglas.vida, d = () => sesion.datos;
  // opciones de PB.Partida.nueva: ok(opciones) o error('sinfin_cerrado')
  function empieza(modo, extra = {}) {
    if (modo === 'sinfin' && !d().sinfinAbierto) return PB.error('sinfin_cerrado');
    return PB.ok({
      semilla: reloj.semilla(), modo, equipo: d().equipo.slice(), niveles: { ...d().niveles },
      primeraPartida: d().partidas === 0, menosEnemigos: d().cortas >= V.cortasParaAyuda, ...extra,
    });
  }
  // lo que dice Lola antes de la sala de esa planta ('' si nada): solo en la historia y en las primeras partidas
  function frase(modo, planta) {
    if (modo !== 'historia' || d().partidasHistoria >= reglas.guia.partidas) return '';
    return reglas.guia.frases[planta] || '';
  }
  const mejor = (a, b) => a.planta > b.planta || (a.planta === b.planta && a.puntos > b.puntos);
  // «te faltaron»: contra el récord del sin fin (plantas o, si empatan, puntos); en la historia, las plantas hasta el jefe
  function faltan(r) {
    if (r.modo === 'historia') return r.resultado === 'victoria' ? null : { plantas: reglas.plantas.historia.plantas - r.planta, jefe: true };
    const rec = d().record;
    if (rec.planta === 0 || mejor(r, rec)) return null;
    return rec.planta > r.planta ? { plantas: rec.planta - r.planta } : { puntos: rec.puntos - r.puntos };
  }
  function marcas(r) {
    if (r.modo !== 'sinfin') return { nuevoRecord: false, mejorSemana: false };
    const D = d(), clave = diario.claveSemana();
    if (D.semana.clave !== clave) D.semana = { clave, planta: 0, puntos: 0 };
    const nuevoRecord = mejor(r, D.record), mejorSemana = mejor(r, D.semana);
    if (nuevoRecord) D.record = { planta: r.planta, puntos: r.puntos };
    if (mejorSemana) D.semana = { clave, planta: r.planta, puntos: r.puntos };
    return { nuevoRecord, mejorSemana };
  }
  // la historia superada por primera vez: fichas, JunkCoon y el sin fin abierto
  function premioHistoria(r) {
    const D = d();
    if (r.modo === 'historia') D.historia.mejorPlanta = Math.max(D.historia.mejorPlanta, r.planta);
    if (r.modo !== 'historia' || r.resultado !== 'victoria' || D.historia.superada) return null;
    const p = reglas.jefe.premio;
    D.historia.superada = true; D.sinfinAbierto = true; D.fichas += p.fichas;
    if (!D.desbloqueadas.includes(p.criatura)) D.desbloqueadas.push(p.criatura);
    return { fichas: p.fichas, criatura: p.criatura };
  }
  // la criatura del equipo más cerca de subir: { id, nivel, siguiente, falta } (null si todas al máximo)
  function casiSube() {
    const D = d(), opciones = D.equipo.map(id => ({ id, nivel: D.niveles[id], precio: PB.progreso.coste(reglas, D.niveles[id]) })).filter(c => c.precio !== null);
    if (!opciones.length) return null;
    const c = opciones.reduce((a, b) => (b.precio < a.precio ? b : a));
    return { id: c.id, nivel: c.nivel, siguiente: c.nivel + 1, precio: c.precio, falta: Math.max(0, c.precio - D.fichas) };
  }
  function cuentaMisiones(r) {
    const c = { ...(r.cuenta || {}), partida: 1 };
    if (r.planta >= 6) c.planta6 = 1;
    if (r.puntos >= V.puntosMision) c.puntos20k = 1;
    return c;
  }
  function contadores(r) {
    const D = d();
    D.partidas += 1;
    if (r.modo === 'historia') D.partidasHistoria += 1;
    D.cortas = r.planta < V.plantaCorta ? D.cortas + 1 : 0;
  }
  // r = { modo, resultado: 'tiempo' | 'victoria' | 'abandono', planta, puntos, fichas, cuenta: { vasija, cofre, enemigo, caos, escalera } }
  function termina(r) {
    const D = d(), primera = diario.esPrimeraDelDia, multiplicador = primera ? V.primeraDelDia : 1;
    const fichasGanadas = Math.floor(r.fichas) * multiplicador, falta = faltan(r);
    D.fichas += fichasGanadas;
    if (primera) diario.marcaPrimera();
    const m = marcas(r), premio = premioHistoria(r);
    contadores(r);
    const misiones = diario.apunta(cuentaMisiones(r));
    sesion.guarda();
    if (r.modo === 'sinfin') clasificacion.envia({ planta: r.planta, puntos: r.puntos, semana: D.semana.clave });
    return PB.ok({ modo: r.modo, resultado: r.resultado, planta: r.planta, puntos: r.puntos, fichasPartida: Math.floor(r.fichas), multiplicador,
      fichasGanadas, premio, ...m, faltan: falta, criatura: casiSube(), misiones, fichasTotal: D.fichas, record: { ...D.record } });
  }
  // sube un nivel a la criatura pagando fichas: ok({ id, nivel, fichas }) o error('no_la_tienes' | 'nivel_maximo' | 'sin_fichas')
  function subeNivel(id) {
    const D = d();
    if (!D.desbloqueadas.includes(id)) return PB.error('no_la_tienes', { id });
    const r = PB.progreso.sube(reglas, D.niveles[id], D.fichas);
    if (!r.ok) return r;
    D.niveles[id] = r.valor.nivel; D.fichas = r.valor.fichas;
    sesion.guarda();
    return PB.ok({ id, nivel: r.valor.nivel, fichas: r.valor.fichas });
  }
  // pone de líder (primera bola) a una criatura desbloqueada; si no estaba en el equipo, sale la última
  function ponLider(id) {
    const D = d();
    if (!D.desbloqueadas.includes(id)) return PB.error('no_la_tienes', { id });
    const resto = D.equipo.filter(x => x !== id);
    D.equipo = [id, ...resto].slice(0, reglas.criaturas.equipo.length);
    sesion.guarda();
    return PB.ok(D.equipo.slice());
  }
  return { empieza, frase, termina, subeNivel, ponLider, casiSube };
};

;
// Fans of Pinball · adaptador · DOM: las ayudas de página que usan todas las pantallas y ventanas. PB.crea monta un elemento, PB.capa() es
// la capa de interfaz (#pb-capa, encima del lienzo) y PB.imagen(nombre, escala) da un <img> pixelado de img/ a escala entera.
'use strict';
// PB.crea('button', { className: 'pb-boton', textContent: tr('Vale'), onclick: fn }, hijo1, hijo2…)
PB.crea = (etiqueta, props = {}, ...hijos) => {
  const e = Object.assign(document.createElement(etiqueta), props);
  e.append(...hijos);
  return e;
};
PB.capa = () => document.getElementById('pb-capa');
// una imagen de img/ a escala entera (el tamaño CSS sale del natural × escala, sin suavizar)
PB.imagen = (archivo, escala = 2, clase = '') => {
  const img = PB.crea('img', { src: AJUSTES.arte.carpeta + archivo, alt: '', className: 'pb-pixel ' + clase, draggable: false });
  img.addEventListener('load', () => { img.style.width = img.naturalWidth * escala + 'px'; img.style.height = img.naturalHeight * escala + 'px'; }, { once: true });
  return img;
};
// un número con puntos de miles (12.345)
PB.miles = n => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, typeof IDIOMA !== 'undefined' && NUCLEO.idioma === 'en' ? ',' : '.');

;
// Fans of Pinball · adaptador · ALMACÉN LOCAL: la partida guardada en el localStorage de este móvil, con la clave de AJUSTES.guardado
// (`for-pinball-v1`), un solo JSON. Sin almacenamiento (modo privado) o con el JSON roto no hay partida guardada y se juega igual.
'use strict';
PB.creaAlmacenLocal = (clave, almacenamiento) => ({
  carga() {
    try { return JSON.parse(almacenamiento.getItem(clave)) || null; } catch (e) { return null; }   // sin almacenamiento o JSON roto: no hay partida
  },
  guarda(json) {
    try { almacenamiento.setItem(clave, JSON.stringify(json)); return true; } catch (e) { return false; }   // sin almacenamiento: se juega sin guardar
  },
});

;
// Fans of Pinball · adaptador · RELOJ: la hora de verdad (para el día de la racha, las misiones y la semana de la clasificación) y una
// semilla nueva para cada partida. Es la de core (HORA.ahora) más lo que se adelante con DEV. La mesa NO usa este reloj: cuenta pasos.
'use strict';
PB.creaReloj = (hora = () => (typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()), azar = Math.random) => {
  let desfase = 0;
  return {
    ahora: () => hora() + desfase,
    adelantaDias(dias) { desfase += dias * 86400000; },   // DEV
    semilla: () => Math.floor(azar() * 4294967296),
  };
};

;
// Fans of Pinball · adaptador · CLASIFICACIÓN: el ÚNICO punto de enganche con la clasificación contra otros jugadores (PROTOTIPO.md,
// «Récord y clasificación»). Hoy NO habla con el servidor: las funciones que hacen falta (marca y ranking del sin fin, como las de
// Basement en servidor/115) piden un SQL nuevo con el sí de Pepins o Arkioner. Mientras, envia() no manda nada y lee() devuelve solo el
// récord propio de este móvil. Cuando el SQL esté aplicado, se cambia este archivo por uno que llame a esas funciones con el mismo contrato:
//   envia({ planta, puntos, semana }) → PB.ok({ enviado: bool, motivo })
//   lee() → PB.ok({ semana: { clave, planta, puntos }, siempre: { planta, puntos }, lista: [{ nombre, planta, puntos, puesto, tu }], cierraEn: ms })
'use strict';
PB.creaClasificacionLocal = ({ sesion, diario }) => ({
  envia: () => PB.ok({ enviado: false, motivo: 'sin_servidor' }),
  lee() {
    const D = sesion.datos, clave = diario.claveSemana();
    const semana = D.semana.clave === clave ? { ...D.semana } : { clave, planta: 0, puntos: 0 };
    const lista = semana.planta ? [{ nombre: 'Tú', planta: semana.planta, puntos: semana.puntos, puesto: 1, tu: true }] : [];
    return PB.ok({ semana, siempre: { ...D.record }, lista, cierraEn: diario.hastaLunes() });
  },
});

;
// Fans of Pinball · adaptador · IMÁGENES: carga y decodifica, antes de jugar, todos los PNG de AJUSTES.arte.imagenes y las posturas ya hechas (MOVIL.md, apartado 3:
// nada se decodifica a mitad de partida). carga() da una promesa con { nombre: Image }; una imagen que falta se queda como un hueco de 1 px
// (y se dice en la consola) para que el juego no se caiga si Yoshi aún no la ha entregado.
'use strict';
PB.cargaImagenes = arte => {
  const una = (nombre, archivo) => new Promise(listo => {
    const img = new Image();
    img.onload = () => (img.decode ? img.decode().catch(() => null) : Promise.resolve()).then(() => listo([nombre, img]));
    img.onerror = () => { console.warn('Fans of Pinball: falta la imagen ' + archivo); listo([nombre, PB.hueco()]); };
    img.src = arte.carpeta + archivo;
  });
  // las posturas cómicas que ya existen (AJUSTES.arte.posturasHechas) se guardan como 'postura:<nombre>'
  const posturas = arte.posturasHechas.map(n => ['postura:' + n, 'ovillo-' + n + '.png']);
  return Promise.all(Object.entries(arte.imagenes).concat(posturas).map(([n, a]) => una(n, a))).then(pares => Object.fromEntries(pares));
};
// un lienzo vacío (transparente) de 1x1: lo que se pinta cuando falta una imagen
PB.hueco = () => PB.lienzoNuevo(1, 1);
PB.lienzoNuevo = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w); c.height = Math.max(1, h);
  return c;
};

;
// Fans of Pinball · adaptador · SPRITES: lo que se prepara UNA vez al cargar, píxel a píxel y sin suavizado (ARTE.md, «Cómo pintarlo sin
// que se emborrone»): las palas grandes y cortas giradas en 9 ángulos (y sus versiones teñidas: aviso del láser, congelada y lenta), el
// ovillo de cada criatura (y sus posturas cómicas, si existen) girado en 16, la cápsula aplastada y estirada en cada eje del choque, los
// dibujos de otros juegos reducidos a su tamaño, las siluetas blancas del destello, los tintes y las luces del decorado.
// Todo se hace leyendo y escribiendo píxeles (getImageData / putImageData): cada píxel de salida copia UN píxel del dibujo pequeño, así
// que sale un píxel de verdad del tamaño de los demás. Después la partida solo hace drawImage de estos lienzos a escala entera.
'use strict';
PB.sprites = (() => {
  const pixeles = src => {
    const c = PB.lienzoNuevo(src.width, src.height), x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(src, 0, 0);
    return x.getImageData(0, 0, c.width, c.height);
  };
  function lienzoDe(datos) {
    const c = PB.lienzoNuevo(datos.width, datos.height);
    c.getContext('2d').putImageData(datos, 0, 0);
    return c;
  }
  // un lienzo w x h donde cada píxel copia el de muestra(x, y) → [sx, sy] del dibujo (o nada si cae fuera)
  function remuestrea(src, w, h, muestra) {
    const d = pixeles(src), sal = new ImageData(w, h), o = sal.data, s = d.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [sx, sy] = muestra(x + 0.5, y + 0.5);
        if (sx < 0 || sy < 0 || sx >= d.width || sy >= d.height) continue;
        const i = (Math.floor(sy) * d.width + Math.floor(sx)) * 4, j = (y * w + x) * 4;
        o[j] = s[i]; o[j + 1] = s[i + 1]; o[j + 2] = s[i + 2]; o[j + 3] = s[i + 3];
      }
    }
    return lienzoDe(sal);
  }
  // aplastada, estirada o reducida: ancho w y alto h, al vecino más próximo
  const ajusta = (src, w, h) => remuestrea(src, w, h, (x, y) => [x * src.width / w, y * src.height / h]);
  // reducida a la parte `f` de su tamaño (f = 1: tal cual)
  const reduce = (src, f) => (f === 1 ? src : ajusta(src, Math.max(1, Math.round(src.width * f)), Math.max(1, Math.round(src.height * f))));
  // girada `ang` radianes (sentido de las agujas, como el mundo) alrededor de (px, py); sale en un cuadrado de lado `lado` con el eje en medio
  function gira(src, ang, px, py, lado) {
    const c = Math.cos(-ang), s = Math.sin(-ang), m = lado / 2;
    return remuestrea(src, lado, lado, (x, y) => { const dx = x - m, dy = y - m; return [px + dx * c - dy * s, py + dx * s + dy * c]; });
  }
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  // mezcla cada píxel visible con un color (fuerza de 0 a 1); fuerza 1 = silueta
  function tine(src, hex, fuerza) {
    const d = pixeles(src), t = rgb(hex);
    for (let i = 0; i < d.data.length; i += 4) {
      if (!d.data[i + 3]) continue;
      for (let k = 0; k < 3; k++) d.data[i + k] = Math.round(d.data[i + k] * (1 - fuerza) + t[k] * fuerza);
    }
    return lienzoDe(d);
  }
  return { ajusta, reduce, gira, tine };
})();

// Prepara todo lo de la partida a partir de las imágenes cargadas. Devuelve { img, palas, ovillos, aplastes, enemigos, jefe, ... }
PB.preparaSprites = (img, arte, mesa) => {
  const S = PB.sprites, T = arte.tintes;
  // los cuadros girados de una pala: de `desde` a `hasta` radianes, en n pasos, con su eje
  function cuadrosPala(fuente, eje, desde, hasta) {
    const n = arte.angulosPala, lado = 2 * Math.ceil(Math.hypot(fuente.width, fuente.height)) + 2, lista = [];
    for (let i = 0; i < n; i++) {
      const a = desde + (hasta - desde) * i / (n - 1), base = S.gira(fuente, a, eje[0], eje[1], lado);
      lista.push({ a, normal: base, aviso: S.tine(base, T.aviso, 0.55), congelada: S.tine(base, T.congelada, 0.6), lenta: S.tine(base, T.lenta, 0.6) });
    }
    return { lado, lista };
  }
  // de arriba a reposo; la derecha gira con el ángulo del mundo menos π (su dibujo ya apunta a la izquierda)
  function rango(p) { const d = p.lado === 'derecha' ? Math.PI : 0; return [p.arriba - d, p.reposo - d].sort((a, b) => a - b); }
  // una pala por id: las de abajo con el dibujo grande y las de arriba con el corto
  const palas = {};
  for (const p of mesa.palas) {
    const corta = p.nivel === 'arriba' ? 'Corta' : '', fuente = img[(p.lado === 'izquierda' ? 'palaIzquierda' : 'palaDerecha') + corta];
    const eje = p.lado === 'izquierda' ? arte.pivotePala : [fuente.width - arte.pivotePala[0], arte.pivotePala[1]];
    palas[p.id] = cuadrosPala(fuente, eje, ...rango(p));
  }
  const giros = fuente => Array.from({ length: arte.angulosOvillo }, (_, i) =>
    S.gira(fuente, i * 2 * Math.PI / arte.angulosOvillo, fuente.width / 2, fuente.height / 2, Math.max(fuente.width, fuente.height)));
  // el ovillo de cada criatura y sus posturas cómicas (solo las que ya existen: AJUSTES.arte.posturasHechas)
  const ovillos = {}, posturas = {};
  for (const [id, c] of Object.entries(arte.criaturas)) {
    ovillos[id] = giros(img[c.ovillo]); posturas[id] = {};
    for (const [nombre, p] of Object.entries(arte.posturas)) {
      const clave = c.nombre + '-' + (p.archivo || nombre);
      if (img['postura:' + clave]) posturas[id][nombre] = giros(img['postura:' + clave]);
    }
  }
  // la cápsula aplastada: cada cuadro de AJUSTES.arte.aplaste girado en cada eje (el eje del choque, en media vuelta)
  const cap = img.capsula, lado = Math.ceil(Math.hypot(cap.width + 6, cap.height + 6));
  const aplastes = arte.aplaste.cuadros.map(([w, h]) => {
    const base = S.ajusta(cap, w, h);
    return Array.from({ length: arte.angulosAplaste }, (_, i) => S.gira(base, i * Math.PI / arte.angulosAplaste - Math.PI / 2, w / 2, h / 2, lado));
  });
  const enemigos = {};
  for (const [tipo, e] of Object.entries(arte.enemigos)) {
    const base = S.reduce(img[e.img], e.reduce), c = e.tinte ? S.tine(base, e.tinte, 0.35) : base;
    enemigos[tipo] = { c, golpe: S.tine(c, T.golpe, 1), sinCasco: base };
  }
  const jefe = S.reduce(img[arte.jefe.img], arte.jefe.reduce), caja = S.reduce(img[arte.jefe.caja], arte.jefe.reduceCaja);
  const proyectiles = {};
  for (const tipo of ['cafe', 'cubito', 'bolsa']) proyectiles[tipo] = S.reduce(img[arte.proyectiles[tipo]], arte.proyectiles.reduce);
  return {
    img, palas, ovillos, posturas, aplastes, enemigos, proyectiles,
    jefe: { c: jefe, golpe: S.tine(jefe, T.golpe, 1), rabia: S.tine(jefe, T.rabia, 0.4) },
    caja: { c: caja, golpe: S.tine(caja, T.golpe, 1) },
    rampaLuz: S.tine(img.rampaEntrada, '#fad949', 0.7),
    luz: { rebotadorIzquierdo: S.tine(img.rebotadorIzquierdo, T.luz, 0.6), rebotadorDerecho: S.tine(img.rebotadorDerecho, T.luz, 0.6),
      fotocopiadora: S.tine(img.fotocopiadora, T.luz, 0.35), tienda: S.tine(img.tienda, '#fad949', 0.3) },
  };
};

;
// Fans of Pinball · adaptador · LIENZO: los dos lienzos de MOVIL.md (apartado 3). Uno interno pequeño (la vista de la cámara, unos 206
// píxeles de ancho: 1 por unidad del mundo) donde se pinta todo a x1, y el de pantalla, en píxeles físicos, donde se copia con UN drawImage
// a escala entera. Escala = redondeo de (ancho físico ÷ 206) y el ancho interno se ajusta para llenar la pantalla (si el redondeo deja la
// vista más estrecha que la mesa, se usa la parte entera). Una pantalla alta ve más mesa, nunca se estira.
// Sin suavizado en los dos (se repite tras cada cambio de tamaño). aCss() pasa un punto lógico de la vista a píxeles CSS (para el HTML).
'use strict';
PB.creaLienzo = (lienzo, arte, mesa) => {
  const vista = PB.lienzoNuevo(1, 1);
  const pantalla = lienzo.getContext('2d', { alpha: false });
  let ctx = vista.getContext('2d'), escala = 1, dpr = 1, offX = 0;
  const yo = {
    vista, get ctx() { return ctx; }, get escala() { return escala; }, ancho: 1, alto: 1,
    // recalcula los tamaños (al arrancar y en cada resize)
    tamano() {
      dpr = window.devicePixelRatio || 1;
      const fw = Math.round(window.innerWidth * dpr), fh = Math.round(window.innerHeight * dpr);
      escala = Math.max(1, Math.round(fw / arte.anchoLienzo));
      if (fw / escala < mesa.ancho * arte.pxPorUnidad + 8) escala = Math.max(1, Math.floor(fw / arte.anchoLienzo));
      yo.ancho = Math.ceil(fw / escala); yo.alto = Math.ceil(fh / escala);
      offX = Math.floor((fw - yo.ancho * escala) / 2);
      lienzo.width = fw; lienzo.height = fh;
      vista.width = yo.ancho; vista.height = yo.alto;
      ctx = vista.getContext('2d');
      ctx.imageSmoothingEnabled = false; pantalla.imageSmoothingEnabled = false;
    },
    // copia la vista a la pantalla, a escala entera
    presenta() {
      pantalla.fillStyle = arte.colorFondo;
      pantalla.fillRect(0, 0, lienzo.width, lienzo.height);
      pantalla.drawImage(vista, 0, 0, yo.ancho, yo.alto, offX, 0, yo.ancho * escala, yo.alto * escala);
    },
    aCss: (lx, ly) => ({ x: (offX + lx * escala) / dpr, y: (ly * escala) / dpr }),
    // de píxeles CSS a lógicos de la vista (la franja de arriba, los toques…)
    deCss: (x, y) => ({ x: (x * dpr - offX) / escala, y: (y * dpr) / escala }),
    captura: q => { try { return lienzo.toDataURL('image/jpeg', q || 0.6); } catch (e) { return null; } },   // lienzo manchado (no pasa con imágenes propias): sin captura
  };
  return yo;
};

;
// Fans of Pinball · adaptador · CÁMARA: sigue a la bola entre los dos niveles (PROTOTIPO.md, «Controles y mesa»; MOVIL.md, «Cámara»):
// suave, con un poco de adelanto en la dirección en que va y sin saltos; con varias bolas (CAOS) sigue a la más baja; las palas del nivel
// de la bola siempre a la vista si cabe, y la bola siempre. Se mueve en píxeles enteros del lienzo (una sola densidad: ARTE.md) y
// lleva el temblor (★5: nunca más de 0,2 s). Coordenadas: y en unidades del mundo; pos() da la esquina de la vista en píxeles lógicos.
'use strict';
PB.creaCamara = (reglas, arte, mesa) => {   // reglas = AJUSTES.jugo
  const C = reglas.camara, K = arte.pxPorUnidad, NIVEL = mesa.niveles[0].y1;
  const palasY = { arriba: 0, abajo: 0 };
  for (const p of mesa.palas) palasY[p.nivel] = Math.max(palasY[p.nivel], p.y);
  let y = 0, pegada = true, amp = 0, queda = 0;
  const pos = { x: 0, y: 0 };
  // la bola a seguir: la más baja (la que va hacia las palas)
  function objetivo(bolas) {
    let b = null;
    for (const o of bolas) if (!b || o.y > b.y) b = o;
    return b;
  }
  // la y (arriba de la vista, en unidades) que se quiere para esa bola con una vista de `alto` unidades
  function quiere(b, alto, techo) {
    const ade = Math.max(-C.adelantoMax, Math.min(C.adelantoMax, b.vy * C.adelanto));
    let top = b.y + ade - techo - (alto - techo) * 0.5;   // centrada en lo que no tapa el marcador
    const pala = b.y < NIVEL ? palasY.arriba : palasY.abajo;
    top = Math.max(top, pala + C.margenPalas - alto);   // las palas de su nivel, a la vista
    top = Math.min(top, b.y - C.margenBola - techo);    // pero la bola, siempre (por debajo del marcador)
    return Math.max(-techo, Math.min(mesa.alto - alto, top));
  }
  return {
    // vista: { ancho, alto } en píxeles lógicos; techo: unidades que tapa el marcador arriba (la cámara puede subir eso por encima de la mesa)
    sigue(foto, dt, vista, techo = 0) {
      const b = objetivo(foto.bolas), alto = vista.alto / K;
      if (b) {
        const meta = quiere(b, alto, techo);
        y = pegada ? meta : y + (meta - y) * Math.min(1, C.suave * dt);
        pegada = false;
      }
      y = Math.max(-techo, Math.min(Math.max(0, mesa.alto - alto), y));
      queda = Math.max(0, queda - dt);
      const t = queda > 0 ? amp : 0;
      pos.x = Math.floor(((mesa.ancho + 2 * arte.margen) * K - vista.ancho) / 2) + (t ? Math.round((Math.random() * 2 - 1) * t) : 0);
      pos.y = Math.round(y * K) + (t ? Math.round((Math.random() * 2 - 1) * t) : 0);
      return pos;
    },
    // la próxima vez se pone de golpe sobre la bola (al empezar una sala)
    pega() { pegada = true; },
    // temblor de `px` píxeles lógicos (se queda con el mayor de los que coincidan)
    tiembla(px) { amp = queda > 0 ? Math.max(amp, px) : px; queda = reglas.temblor.segundos; },
    get y() { return y; },
  };
};

;
// Fans of Pinball · adaptador · FONDO DE LA MESA: se pinta UNA vez en un lienzo aparte (MOVIL.md, «Capas») con los dos niveles: el suelo
// de oficinas con su decoración en los márgenes (mesa-oficinas-alta arriba y mesa-oficinas-baja abajo, de 206x320 cada una), la rampa
// (su tramo repetido desde la boca hasta la fotocopiadora) y las paredes fijas, que se pintan estampando la baldosa pared.png a lo largo
// de cada segmento, píxel a píxel (un raíl con su contorno). El decorado grande que cambia (ascensor, tienda, máquinas…) lo pinta el
// pintor encima. Cada cuadro copia solo el trozo que ve la cámara. Coordenadas del fondo: x = x del mundo + margen, y = y del mundo.
'use strict';
// estampa una baldosa a lo largo de un segmento (en píxeles del lienzo), cada píxel: una pared gruesa con su borde oscuro
PB.estampaPared = (ctx, baldosa, ax, ay, bx, by) => {
  const w = baldosa.width, h = baldosa.height, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    ctx.drawImage(baldosa, Math.round(ax + (bx - ax) * t - w / 2), Math.round(ay + (by - ay) * t - h / 2));
  }
};

PB.creaFondo = (sp, arte, mesa) => {
  const K = arte.pxPorUnidad, M = arte.margen, img = sp.img;
  const c = PB.lienzoNuevo((mesa.ancho + 2 * M) * K, mesa.alto * K), ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const lx = x => Math.round((x + M) * K), ly = y => Math.round(y * K);
  // un nivel: su dibujo desde arriba (si mide menos que el nivel, se repite hacia abajo)
  function suelo(dibujo, nivel) {
    for (let y = nivel.y0; y < nivel.y1; y += dibujo.height) ctx.drawImage(dibujo, 0, ly(y));
  }
  // la rampa: de la boca (abajo, bajo el embudo) a la fotocopiadora (arriba), su tramo repetido
  function rampa() {
    const r = mesa.rampa, [x, y1] = r.camino[0], y0 = mesa.fotocopiadora.y + mesa.fotocopiadora.alto, t = img.rampaTramo;
    for (let y = ly(y0); y < ly(y1); y += t.height) ctx.drawImage(t, lx(x) - Math.floor(t.width / 2), y);
  }
  suelo(img.mesaAlta, mesa.niveles[0]);
  suelo(img.mesaBaja, mesa.niveles[1]);
  for (const p of mesa.paredes) PB.estampaPared(ctx, img.pared, lx(p[0]), ly(p[1]), lx(p[2]), ly(p[3]));
  rampa();
  return { lienzo: c, lx, ly };
};

;
// Fans of Pinball · adaptador · PARTÍCULAS: un grupo FIJO creado al empezar (200, AJUSTES.jugo.particulas) y reciclado; si se llena, se
// pisa la más vieja (MOVIL.md, apartado 3: nada de crear objetos en el bucle). Cada partícula es un recorte de un dibujo (piezas de la
// maceta rota, chispas de la diana encendida, papeles de la fotocopiadora…) que salta y cae; se pinta con drawImage, sin girar. Posiciones en unidades del mundo.
'use strict';
PB.creaParticulas = reglas => {
  const P = reglas.particulas, grupo = [];
  for (let i = 0; i < P.tope; i++) grupo.push({ vivo: false, x: 0, y: 0, vx: 0, vy: 0, t: 0, vida: 0, img: null, sx: 0, sy: 0, lado: 0, peso: 1 });
  let siguiente = 0, vivas = 0;
  // una partícula: recorte cuadrado (sx, sy, lado) del dibujo `img`, con velocidad y vida; peso 0 = flota (chispas)
  function una(img, sx, sy, lado, x, y, vx, vy, vida, peso) {
    const p = grupo[siguiente];
    siguiente = (siguiente + 1) % grupo.length;
    p.vivo = true; p.img = img; p.sx = sx; p.sy = sy; p.lado = lado; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.t = 0; p.vida = vida; p.peso = peso;
  }
  return {
    // n piezas de `img` que saltan desde (x, y) en abanico hacia arriba
    estalla(img, x, y, n, fuerza = 90, lado = 4, peso = 1) {
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = fuerza * (0.5 + Math.random() * 0.7);
        const sx = Math.floor(Math.random() * Math.max(1, img.width - lado)), sy = Math.floor(Math.random() * Math.max(1, img.height - lado));
        una(img, sx, sy, lado, x, y, Math.cos(ang) * v, Math.sin(ang) * v, P.vida * (0.7 + Math.random() * 0.6), peso);
      }
    },
    // n chispas en círculo (explosiones): sin gravedad
    anillo(img, x, y, n, fuerza = 120, lado = 3) {
      for (let i = 0; i < n; i++) {
        const ang = i / n * Math.PI * 2, sx = Math.floor(img.width / 2 - lado / 2), sy = Math.floor(img.height / 2 - lado / 2);
        una(img, sx, sy, lado, x, y, Math.cos(ang) * fuerza, Math.sin(ang) * fuerza, P.vida * 0.6, 0);
      }
    },
    paso(dt) {
      vivas = 0;
      for (const p of grupo) {
        if (!p.vivo) continue;
        p.t += dt;
        if (p.t >= p.vida) { p.vivo = false; continue; }
        p.vy += P.gravedad * p.peso * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        vivas++;
      }
    },
    // pinta a x1, como todo (el recorte es de un dibujo de la mesa); cam = esquina de la vista en px del lienzo; lx(x)/ly(y) del fondo
    pinta(ctx, cam, lx, ly) {
      for (const p of grupo) {
        if (!p.vivo) continue;
        const h = p.lado >> 1;
        ctx.drawImage(p.img, p.sx, p.sy, p.lado, p.lado, Math.round(lx(p.x) - cam.x) - h, Math.round(ly(p.y) - cam.y) - h, p.lado, p.lado);
      }
    },
    get vivas() { return vivas; },
    vacia() { for (const p of grupo) p.vivo = false; },
  };
};

;
// Fans of Pinball · adaptador · POSTURAS CÓMICAS del héroe dentro de la cápsula (ARTE.md, «Receta de estilo»): decide, para cada bola,
// si toca una postura y cuál. Aplastado unos 0,3 s tras un golpe fuerte; mareado tras muchos rebotes seguidos sin tocar una pala;
// dormido cuando la bola espera en el lanzador o se queda atrapada en una pala un rato; cabeza abajo al caer rápido. Las cifras y los
// nombres están en AJUSTES.arte.posturas; si el dibujo de una postura aún no existe, el pintor usa el ovillo normal. Solo pantalla.
'use strict';
PB.creaPosturas = arte => {
  const P = arte.posturas, estado = new Map();   // id de bola → { aplastado, mareado, rebotes, quieta }
  let ultima = null;   // la foto del último paso (para saber qué bola está cerca de un golpe)
  const de = id => estado.get(id) || estado.set(id, { aplastado: 0, mareado: 0, rebotes: 0, quieta: 0 }).get(id);
  // la bola más cercana a (x, y) (las de la foto anterior), o null
  function cercana(x, y) {
    let mejor = null, d = 40;
    for (const b of (ultima ? ultima.bolas : [])) { const e = Math.hypot(b.x - x, b.y - y); if (e < d) { d = e; mejor = b; } }
    return mejor;
  }
  return {
    // un rebote contra algo en (x, y); fuerte: aplasta
    rebote(x, y, fuerte) {
      const b = cercana(x, y);
      if (!b) return;
      const e = de(b.id);
      e.rebotes += 1;
      if (fuerte) e.aplastado = P.aplastado.segundos;
      if (e.rebotes >= P.mareado.rebotes) { e.mareado = P.mareado.segundos; e.rebotes = 0; }
    },
    // la pala toca la bola: se acaba la racha de rebotes (y si va muy fuerte, también se aplasta)
    pala(x, y, fuerte) {
      const b = cercana(x, y);
      if (!b) return;
      const e = de(b.id);
      e.rebotes = 0;
      if (fuerte) e.aplastado = P.aplastado.segundos;
    },
    paso(foto, dt) {
      ultima = foto;
      for (const b of foto.bolas) {
        const e = de(b.id), quieta = b.espera || (b.atrapada && Math.hypot(b.vx, b.vy) < 15);
        e.aplastado = Math.max(0, e.aplastado - dt); e.mareado = Math.max(0, e.mareado - dt);
        e.quieta = quieta ? e.quieta + dt : 0;
      }
      if (estado.size > 12) estado.clear();   // bolas de salas pasadas
    },
    // el nombre de la postura de la bola (de AJUSTES.arte.posturas) o null
    cual(b) {
      const e = estado.get(b.id);
      if (!e) return b.espera ? 'dormido' : null;
      if (e.aplastado > 0) return 'aplastado';
      if (e.mareado > 0) return 'mareado';
      if (b.espera || e.quieta >= P.dormido.segundos) return 'dormido';
      return !b.viajando && b.vy > P.cabezaAbajo.velocidad ? 'cabezaAbajo' : null;
    },
  };
};

;
// Fans of Pinball · adaptador · PINTOR DE LA MESA: cada cuadro copia el trozo de fondo que ve la cámara y pinta encima, a x1 (una sola
// densidad de píxel) y en posiciones enteras, con drawImage de los lienzos de PB.preparaSprites, lo que trae la foto del dominio: el
// decorado grande (ascensor, tienda de Lola, fotocopiadora, rebotadores, máquinas de café), la boca de la rampa, dianas, rompibles,
// becarios, el jefe y sus cajas, proyectiles, palas, bolas (el ovillo girado, en su postura cómica si la hay, y la cápsula encima, sin
// girar, aplastada y estirada en el eje del choque) y partículas.
// PROHIBIDO aquí lo vectorial (arc, lineTo, stroke, curvas, degradados, texto): lo comprueba tests/pinball/unitarios/pintado.test.mjs.
// fillRect solo para destellos y barras (el borde del CAOS, la estela, el láser del jefe). Destellos y aplastes: grupos fijos de marcas.
'use strict';
PB.creaPintor = ({ sp, fondo, arte, jugo, mesa, lienzo, particulas, posturas }) => {
  const A = arte, lx = fondo.lx, ly = fondo.ly, img = sp.img, AP = A.aplaste;
  let ctx = null, cam = null, reloj = 0;
  // grupos fijos de marcas que caducan: destellos (golpe), aplastes (bola), explosiones y la fotocopiadora
  const marcas = n => Array.from({ length: n }, () => ({ x: 0, y: 0, r: 0, t: 0, ang: NaN }));
  const destellos = marcas(8), aplastes = marcas(4), explosiones = marcas(6), copias = marcas(1);
  function marca(lista, x, y, r, t) {
    let m = lista[0];
    for (const o of lista) if (o.t < m.t) m = o;
    m.x = x; m.y = y; m.r = r; m.t = t; m.ang = NaN;
  }
  // la marca viva más cercana a (x, y) dentro de r (o null), sin crear nada: corre en cada cuadro
  function cercana(lista, x, y, r) {
    for (let i = 0; i < lista.length; i++) {
      const m = lista[i];
      if (m.t > 0 && Math.abs(m.x - x) <= r + m.r && Math.abs(m.y - y) <= r + m.r) return m;
    }
    return null;
  }
  const cerca = (lista, x, y, r) => Boolean(cercana(lista, x, y, r));
  // un dibujo con su centro en (x, y) del mundo
  function pon(c, x, y) {
    ctx.drawImage(c, Math.round(lx(x) - cam.x - c.width / 2), Math.round(ly(y) - cam.y - c.height / 2));
  }
  // un dibujo con su esquina de arriba a la izquierda en (x, y) del mundo
  const esquina = (c, x, y) => ctx.drawImage(c, Math.round(lx(x) - cam.x), Math.round(ly(y) - cam.y));
  const parpadea = periodo => Math.floor(reloj / periodo) % 2 === 0;
  function ascensor(f) {
    const e = f.escalera, cx = (e.x0 + e.x1) / 2, c = e.abierta ? img.ascensorAbierto : img.ascensorCerrado;
    esquina(c, cx - c.width / 2, 0);
    if (e.abierta && parpadea(0.25)) { ctx.fillStyle = 'rgba(250, 217, 73, 0.3)'; ctx.fillRect(Math.round(lx(e.x0) - cam.x), Math.round(ly(e.fondo - 4) - cam.y), e.x1 - e.x0, 4); }
  }
  // la tienda: abierta (y con su luz que parpadea) si se puede entrar; con la persiana bajada si ya se usó o faltan fichas
  function tienda(f) {
    const t = f.tienda, c = !t.puede ? img.tiendaCerrada : (parpadea(0.4) ? sp.luz.tienda : img.tienda);
    esquina(c, (t.x0 + t.x1) / 2 - c.width / 2, t.fondo - c.height);
  }
  function fotocopiadora() {
    const fc = mesa.fotocopiadora, c = cerca(copias, fc.x, fc.y, 200) && parpadea(0.06) ? sp.luz.fotocopiadora : img.fotocopiadora;
    esquina(c, fc.x + fc.ancho / 2 - c.width / 2, fc.y);
  }
  function rebotadores(f) {
    mesa.rebotadores.forEach((r, i) => {
      const izq = r.lado === 'izquierdo', clave = izq ? 'rebotadorIzquierdo' : 'rebotadorDerecho', luz = f.rebotadores[i] && f.rebotadores[i].encendida;
      const c = luz ? sp.luz[clave] : img[clave], x0 = Math.min(r.a[0], r.c[0]), x1 = Math.max(r.a[0], r.c[0]);
      esquina(c, (x0 + x1) / 2 - c.width / 2, (r.a[1] + r.c[1]) / 2 - c.height / 2);
    });
  }
  function maquinas(f) {
    for (const m of f.maquinas) pon(m.encendida ? img.maquinaEncendida : img.maquina, m.x, m.y);
  }
  function rampa(f) {
    const r = f.rampa, luz = f.escalera.abierta && parpadea(0.2);
    pon(luz ? sp.rampaLuz : img.rampaEntrada, r.camino[0][0], r.y0 + 4);
  }
  function setas(f) {
    const c = A.cosas.seta;
    for (const s of f.setas) pon(cerca(destellos, s.x, s.y, s.r) ? img[c.encendida] : img[c.img], s.x, s.y);
  }
  function rompibles(f) {
    for (const o of f.rompibles) {
      const c = A.cosas[o.tipo], nombre = Array.isArray(c.img) ? c.img[Math.abs(o.id) % c.img.length] : c.img;
      pon(img[nombre], o.x, o.y);
    }
  }
  function enemigos(f) {
    for (const o of f.enemigos) {
      const e = sp.enemigos[o.tipo] || sp.enemigos.becario, golpe = cerca(destellos, o.x, o.y, o.r);
      pon(golpe ? e.golpe : (o.tipo === 'casco' && !(o.casco > 0) ? e.sinCasco : e.c), o.x, o.y - 2);
    }
  }
  function laser(j, f) {
    const p = f.palas.find(x => x.id === j.laser.pala);
    if (!p || !parpadea(0.08)) return;
    ctx.fillStyle = '#e5322d';
    const n = Math.ceil(Math.hypot(p.x - j.x, p.y - j.y) / 3);
    for (let i = 0; i <= n; i += 1) ctx.fillRect(Math.round(lx(j.x + (p.x - j.x) * i / n) - cam.x), Math.round(ly(j.y + (p.y - j.y) * i / n) - cam.y), 1, 1);
  }
  function jefe(f) {
    const j = f.jefe;
    if (!j || !j.vivo) return;
    for (const c of j.cajas) pon(cerca(destellos, c.x, c.y, c.r) ? sp.caja.golpe : sp.caja.c, c.x, c.y);
    const blanco = cerca(destellos, j.x, j.y, j.r) || (j.abierto && parpadea(0.15));
    pon(blanco ? sp.jefe.golpe : (j.rabia ? sp.jefe.rabia : sp.jefe.c), j.x, j.y);
    if (j.laser) laser(j, f);
  }
  function proyectiles(f) {
    for (const o of f.cafes) pon(sp.proyectiles.cafe, o.x, o.y);
    for (const o of f.cubitos) pon(sp.proyectiles.cubito, o.x, o.y);
    for (const o of f.bolsas) pon(sp.proyectiles.bolsa, o.x, o.y);
  }
  function cuadroPala(p, f) {
    const giros = sp.palas[p.id], rot = p.lado === 'derecha' ? p.angulo - Math.PI : p.angulo, l = giros.lista;
    const i = Math.max(0, Math.min(l.length - 1, Math.round((rot - l[0].a) / (l[l.length - 1].a - l[0].a) * (l.length - 1))));
    const aviso = f.jefe && f.jefe.laser && f.jefe.laser.pala === p.id && parpadea(0.12);
    const c = l[i];
    return p.congelada > 0 ? c.congelada : p.lenta > 0 ? c.lenta : aviso ? c.aviso : c.normal;
  }
  function palas(f) {
    for (const p of f.palas) pon(cuadroPala(p, f), p.x, p.y);
  }
  function estela(b) {
    if (!b.estela) return;
    ctx.fillStyle = parpadea(0.05) ? '#f88f2f' : '#fad949';
    for (const p of b.rastro) ctx.fillRect(Math.round(lx(p.x) - cam.x) - 2, Math.round(ly(p.y) - cam.y) - 2, 4, 4);
  }
  // la cápsula: aplastada y estirada en el eje del choque (del sitio del golpe hacia la bola) durante unos cuadros; si no, la normal
  function capsula(b) {
    const m = cercana(aplastes, b.x, b.y, b.r), paso = m ? Math.floor((AP.segundos * AP.cuadros.length - m.t) / AP.segundos) : -1;
    if (paso < 0 || paso >= AP.cuadros.length) return img.capsula;
    if (Number.isNaN(m.ang)) m.ang = Math.hypot(b.x - m.x, b.y - m.y) > 2 ? Math.atan2(b.y - m.y, b.x - m.x) : Math.atan2(b.vy, b.vx);
    const n = A.angulosAplaste, k = ((Math.round(m.ang / (Math.PI / n)) % n) + n) % n;
    return sp.aplastes[paso][k];
  }
  function bola(b) {
    if (b.enTienda) return;
    const postura = posturas.cual(b), propias = sp.posturas[b.criatura] || {};
    const giros = (postura && propias[postura]) || sp.ovillos[b.criatura] || sp.ovillos.crazybunny, n = giros.length;
    const i = ((Math.round(b.angulo / (2 * Math.PI) * n) % n) + n) % n;
    estela(b);
    ctx.globalAlpha = b.oculta ? 0.45 : 1;
    pon(giros[i], b.x, b.y);
    pon(capsula(b), b.x, b.y);
    ctx.globalAlpha = 1;
    if (b.dinamita && parpadea(0.1)) { ctx.fillStyle = '#e5322d'; ctx.fillRect(Math.round(lx(b.x) - cam.x) - 2, Math.round(ly(b.y - b.r) - cam.y) - 6, 4, 4); }
  }
  function destellosExplosion() {
    for (const m of explosiones) {
      if (m.t <= 0) continue;
      ctx.fillStyle = 'rgba(253, 254, 253, ' + Math.min(0.6, m.t * 4).toFixed(2) + ')';
      const w = m.r * 2;
      ctx.fillRect(Math.round(lx(m.x) - cam.x - w / 2), Math.round(ly(m.y) - cam.y - w / 2), w, w);
    }
  }
  function bordeCaos(f) {
    if (!f.caos.activo || !parpadea(0.12)) return;
    const b = jugo.caos.borde, w = lienzo.ancho, h = lienzo.alto;
    ctx.fillStyle = '#f88f2f';
    ctx.fillRect(0, 0, w, b); ctx.fillRect(0, h - b, w, b); ctx.fillRect(0, 0, b, h); ctx.fillRect(w - b, 0, b, h);
  }
  function caduca(dt) { for (const l of [destellos, aplastes, explosiones, copias]) for (const m of l) m.t -= dt; }
  function decorado(f) {
    ascensor(f); tienda(f); fotocopiadora(); rebotadores(f); rampa(f); maquinas(f);
  }
  return {
    // foto del dominio, esquina de la cámara (px del lienzo) y segundos desde el cuadro anterior
    pinta(f, camara, dt) {
      ctx = lienzo.ctx; cam = camara; reloj += dt;
      ctx.fillStyle = A.colorFondo;
      ctx.fillRect(0, 0, lienzo.ancho, lienzo.alto);
      ctx.drawImage(fondo.lienzo, -cam.x, -cam.y);
      decorado(f); setas(f); rompibles(f); enemigos(f); jefe(f); proyectiles(f); palas(f);
      for (const b of f.bolas) bola(b);
      particulas.pinta(ctx, cam, lx, ly);
      destellosExplosion(); bordeCaos(f);
      caduca(dt);
    },
    destella: (x, y) => marca(destellos, x, y, 2, jugo.destello),
    aplasta: (x, y) => marca(aplastes, x, y, 14, AP.segundos * AP.cuadros.length),
    explota: (x, y, r) => marca(explosiones, x, y, r, 0.15),
    fotocopia: () => marca(copias, mesa.fotocopiadora.x, mesa.fotocopiadora.y, 0, 0.5),
  };
};

;
// Fans of Pinball · adaptador · ENTRADA: los pulgares (MOVIL.md, apartado 1). Pointer Events con un mapa pointerId → lado, decidido en el
// pointerdown por la mitad de la pantalla (no cambia aunque el dedo cruce el centro). Una pala está subida mientras le quede un dedo.
// Todo suelta: pointerup, pointercancel, lostpointercapture, blur, visibilitychange y pagehide. Un toque cortísimo (pulsar y soltar en el
// mismo cuadro) da igualmente un paso «arriba»: ningún toque se pierde. La franja de arriba (marcador y pausa) no acciona palas.
// En el ordenador, flechas o Z y M por la misma puerta. El oyente solo apunta; la física lo lee en el siguiente paso con lee().
'use strict';
PB.creaEntrada = (caja, opciones) => {
  const dedos = new Map(), teclas = { izquierda: 0, derecha: 0 }, pendiente = { izquierda: false, derecha: false };
  const salida = { izquierda: false, derecha: false };
  const TECLAS = { ArrowLeft: 'izquierda', z: 'izquierda', Z: 'izquierda', ArrowRight: 'derecha', m: 'derecha', M: 'derecha' };
  let activa = false, ultimoToque = 0;
  const cuenta = lado => { let n = teclas[lado]; for (const l of dedos.values()) if (l === lado) n++; return n; };
  function baja(lado, ms) { pendiente[lado] = true; ultimoToque = ms; if (opciones.alTocar) opciones.alTocar(lado); }
  function abajo(e) {
    if (!activa || e.target.closest('button, .pb-ventana, .pb-toca')) return;
    if (e.clientY < opciones.franja()) return;
    const lado = e.clientX < window.innerWidth / 2 ? 'izquierda' : 'derecha';
    dedos.set(e.pointerId, lado);
    try { caja.setPointerCapture(e.pointerId); } catch (err) { /* el puntero ya se fue: no hay nada que capturar */ }
    e.preventDefault();
    baja(lado, e.timeStamp);
  }
  const suelta = e => { dedos.delete(e.pointerId); };
  function sueltaTodo() { dedos.clear(); teclas.izquierda = 0; teclas.derecha = 0; }
  caja.addEventListener('pointerdown', abajo);
  for (const fin of ['pointerup', 'pointercancel', 'lostpointercapture']) caja.addEventListener(fin, suelta);
  caja.addEventListener('contextmenu', e => e.preventDefault());
  window.addEventListener('blur', sueltaTodo);
  window.addEventListener('pagehide', sueltaTodo);
  document.addEventListener('visibilitychange', () => { if (document.hidden) sueltaTodo(); });
  window.addEventListener('keydown', e => {
    const lado = TECLAS[e.key];
    if (!lado || !activa || e.repeat) return;
    teclas[lado] = 1; baja(lado, e.timeStamp);
  });
  window.addEventListener('keyup', e => { const lado = TECLAS[e.key]; if (lado) teclas[lado] = 0; });
  return {
    // lo que pide la física en cada paso (el mismo objeto, rellenado: sin basura)
    lee() {
      salida.izquierda = activa && (cuenta('izquierda') > 0 || pendiente.izquierda);
      salida.derecha = activa && (cuenta('derecha') > 0 || pendiente.derecha);
      pendiente.izquierda = false; pendiente.derecha = false;
      return salida;
    },
    activa(si) { activa = Boolean(si); if (!activa) sueltaTodo(); },
    sueltaTodo,
    get ultimoToque() { return ultimoToque; },   // timeStamp del último toque (latencia en el panel DEV)
  };
};

;
// Fans of Pinball · adaptador · SONIDO Y VIBRACIÓN (MOVIL.md, apartado 5): efectos hechos por código con el altavoz de core (tone y noise,
// sin archivos), con freno por efecto (muchos choques no saturan) y el tono que sube con el combo (★3: +1 semitono por paso, tope 12);
// el golpe fuerte lleva su sonido grave. Vibración con navigator.vibrate dentro de try, una cada 60 ms como mucho (★6), y los dos
// interruptores guardados en la partida (opciones.sonido y opciones.vibracion). Al ocultarse la página, el audio se suspende.
// La música son las canciones de la serie (core/js/serie/canciones.js, como en los demás prototipos): la de espera de Microblizz en los menús,
// «gamer» en la mesa, la del jefe con SurvivalBot y más deprisa durante el CAOS. El interruptor de sonido la apaga también.
// Las cuatro funciones sueltas del final son las que pide por su nombre el motor de sonido de core (como en Tiny).
'use strict';
PB.creaSonido = ({ sesion, reglas, jugo }) => {
  const puede = () => typeof tone === 'function' && typeof noise === 'function' && typeof AC !== 'undefined' && AC;
  const st = n => Math.pow(2, Math.min(jugo.combo.semitonoTope, n) / 12);
  // cada sonido: (semitonos) → llamadas a tone(f0, f1, s, onda, vol, retraso) y noise(s, vol, frecuencia, filtro, retraso)
  const SONIDOS = {
    golpe: k => tone(520 * st(k), 700 * st(k), 0.05, 'square', 0.12),
    fuerte: () => { tone(140, 60, 0.16, 'sawtooth', 0.26); noise(0.08, 0.25, 500, 'lowpass'); },
    pala: () => tone(180, 120, 0.04, 'square', 0.1),
    seta: k => tone(880 * st(k), 1320 * st(k), 0.06, 'triangle', 0.14),
    rompe: k => { noise(0.08, 0.2, 1400, 'bandpass'); tone(400 * st(k), 200 * st(k), 0.07, 'square', 0.1); },
    cofre: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.08, 'triangle', 0.16, i * 0.05)); },
    vence: k => { noise(0.1, 0.22, 900, 'lowpass'); tone(330 * st(k), 110, 0.14, 'sawtooth', 0.14); },
    pierde: () => { [392, 330, 262].forEach((f, i) => tone(f, f * 0.9, 0.14, 'sawtooth', 0.16, i * 0.11)); },
    caos: () => { [262, 330, 392, 523, 659].forEach((f, i) => tone(f, f * 1.02, 0.1, 'square', 0.16, i * 0.05)); noise(0.3, 0.15, 3000, 'highpass'); },
    escalera: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.12, 'triangle', 0.18, i * 0.07)); },
    abierta: () => { tone(300, 600, 0.2, 'square', 0.14); tone(600, 900, 0.2, 'square', 0.12, 0.15); },
    explosion: () => { noise(0.3, 0.35, 300, 'lowpass'); tone(90, 40, 0.3, 'sine', 0.3); },
    aviso: () => { tone(880, 880, 0.08, 'square', 0.14); tone(880, 880, 0.08, 'square', 0.14, 0.15); },
    hielo: () => { noise(0.15, 0.2, 4000, 'highpass'); tone(1200, 600, 0.15, 'sine', 0.14); },
    jefe: () => { tone(110, 55, 0.6, 'sawtooth', 0.26); noise(0.5, 0.3, 200, 'lowpass'); },
    mejora: () => { tone(659, 988, 0.14, 'triangle', 0.2); tone(988, 1319, 0.16, 'triangle', 0.16, 0.1); },
    boton: () => tone(520, 620, 0.06, 'square', 0.12),
    ficha: () => tone(1320, 1760, 0.05, 'triangle', 0.1),
    pelos: () => tone(200, 800, 0.5, 'sine', 0.2),
    fin: () => { [523, 392, 330, 262].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.18, i * 0.14)); },
  };
  const ultimo = {};
  let ultimaVibra = 0;
  const op = () => sesion.datos.opciones;
  function guarda(cambio) { Object.assign(op(), cambio); sesion.guarda(); if (typeof applyVolume === 'function') applyVolume(); }
  const yo = {
    toca(nombre, semitonos = 0) {
      const f = SONIDOS[nombre], ahora = performance.now();
      if (!f || !op().sonido || !puede() || ahora - (ultimo[nombre] || 0) < (reglas.freno[nombre] || 0)) return false;
      ultimo[nombre] = ahora;
      f(semitonos);
      return true;
    },
    vibra(patron) {
      const ahora = performance.now();
      if (!op().vibracion || ahora - ultimaVibra < jugo.vibra.minimo) return;
      ultimaVibra = ahora;
      try { if (navigator.vibrate) navigator.vibrate(patron); } catch (e) { /* el navegador no deja vibrar: se juega igual */ }
    },
    get apagado() { return !op().sonido; },
    get sinVibrar() { return !op().vibracion; },
    alterna() { guarda({ sonido: !op().sonido }); },
    alternaVibrar() { guarda({ vibracion: !op().vibracion }); },
    // el primer toque de la página despierta el audio (no en click: MOVIL.md)
    despierta() { if (typeof audioInit === 'function') audioInit(); },
    suspende() { if (puede() && AC.state === 'running') AC.suspend().catch(() => null); },
    reanuda() { if (puede() && AC.state === 'suspended') AC.resume().catch(() => null); },
  };
  return yo;
};
function sonidoApagado() { return Boolean(PB.sonido && PB.sonido.apagado); }
function volGeneral() { return sonidoApagado() ? 0 : AJUSTES.sonido.volumen; }
function volMusica() { return AJUSTES.sonido.musica; }
// qué canción toca: la llama principal.js cada poco
function musicUpdate() {
  if (typeof AC === 'undefined' || !AC || !M.bus || typeof TRACKS === 'undefined') return;
  const e = PB.pantallas.estado(), C = AJUSTES.sonido.canciones;
  const enMesa = e.pantalla === 'partida' && !e.fin && e.fase !== 'fin';
  const quiere = !enMesa ? C.menu : e.jefe ? C.jefe : C.mesa;
  if (M.name !== quiere && TRACKS[quiere]) musicSet(quiere);
  M.tmT = enMesa && e.caos ? AJUSTES.sonido.prisaCaos : 1;
}

;
// Fans of Pinball · adaptador · CIFRAS Y LETREROS en HTML encima del lienzo (el lienzo no lleva texto): los números que saltan (★2: daño
// y puntos, más grandes con el combo), los letreros gordos («¡CAOS!», «¡POR LOS PELOS!», «¡×10!», «PLANTA 3») y las fichas que vuelan a
// su contador y lo hacen latir (★4). Grupos fijos de elementos creados al montar y reciclados: nada se crea en cada golpe.
'use strict';
PB.creaCifras = (capa, jugo) => {
  const J = jugo.cifras, caja = PB.crea('div', { className: 'pb-cifras' }), cifras = [], monedas = [];
  let sig = 0, sigM = 0;
  for (let i = 0; i < J.cuantas; i++) { const d = PB.crea('b', { className: 'pb-cifra' }); cifras.push(d); caja.append(d); }
  for (let i = 0; i < jugo.fichasVuelan.cuantas; i++) { const m = PB.imagen(AJUSTES.arte.imagenes.moneda, 2, 'pb-vuela'); m.hidden = true; monedas.push(m); caja.append(m); }
  const letrero = PB.crea('div', { className: 'pb-letrero', hidden: true });
  caja.append(letrero);
  capa.append(caja);
  let quitaLetrero = 0;
  // reinicia la animación CSS de un elemento
  const reanima = (e, clase) => { e.classList.remove(clase); void e.offsetWidth; e.classList.add(clase); };
  return {
    // un número en (x, y) CSS; combo agranda; clase: '' | 'pb-puntos' | 'pb-critico' | 'pb-tiempo'
    salta(texto, x, y, combo = 0, clase = '') {
      const d = cifras[sig];
      sig = (sig + 1) % cifras.length;
      d.textContent = texto;
      d.className = 'pb-cifra ' + clase;
      d.style.left = Math.round(x) + 'px'; d.style.top = Math.round(y) + 'px';
      d.style.fontSize = Math.min(J.tope, J.base + combo * J.porCombo) + 'px';
      reanima(d, 'pb-sube');
    },
    // un letrero gordo en el centro durante `segundos`; clase: 'pb-naranja' | 'pb-rojo' | 'pb-verde' | 'pb-azul'
    letrero(texto, clase = 'pb-naranja', segundos = 1.2) {
      clearTimeout(quitaLetrero);
      letrero.textContent = texto;
      letrero.className = 'pb-letrero ' + clase;
      letrero.hidden = false;
      reanima(letrero, 'pb-golpea');
      quitaLetrero = setTimeout(() => { letrero.hidden = true; }, segundos * 1000);
    },
    // una ficha vuela de (x, y) CSS al elemento `destino`, que late al llegar
    vuela(x, y, destino, alLlegar) {
      if (!destino) return;
      const m = monedas[sigM], r = destino.getBoundingClientRect();
      sigM = (sigM + 1) % monedas.length;
      m.hidden = false;
      const a = m.animate([{ transform: `translate(${x - 14}px, ${y - 14}px) scale(1.2)` }, { transform: `translate(${r.left + r.width / 2 - 14}px, ${r.top + r.height / 2 - 14}px) scale(0.8)` }],
        { duration: jugo.fichasVuelan.segundos * 1000, easing: 'cubic-bezier(.5,-0.3,.7,1)' });
      a.onfinish = () => { m.hidden = true; reanima(destino, 'pb-late'); if (alLlegar) alLlegar(); };
    },
    limpia() { clearTimeout(quitaLetrero); letrero.hidden = true; for (const m of monedas) m.hidden = true; },
    quita() { caja.remove(); },
  };
};

;
// Fans of Pinball · adaptador · MARCADOR (HTML encima del lienzo, dentro de la zona segura de arriba): la planta, el reloj grande en el
// centro (verde y parado en las plantas sin perder, rojo con poco tiempo), las fichas, los puntos y el combo, la barra de sala con la
// marca donde se abre el ascensor, la barra de CAOS y la pausa en la esquina, lejos de los pulgares. La flecha al ascensor abierto sale
// cuando no se ve. Solo toca el DOM cuando cambia un valor. franja() dice dónde acaba (por debajo, los toques son de las palas).
'use strict';
PB.creaHud = (capa, acciones) => {
  const n = {}, antes = {};
  const icono = (nombre, escala) => PB.imagen(AJUSTES.arte.imagenes[nombre], escala, 'pb-icono');
  n.planta = PB.crea('b'); n.reloj = PB.crea('b'); n.fichas = PB.crea('b'); n.puntos = PB.crea('span'); n.combo = PB.crea('span', { className: 'pb-combo' });
  n.sala = PB.crea('i'); n.umbral = PB.crea('u'); n.caos = PB.crea('i');
  n.cajaFichas = PB.crea('div', { className: 'pb-chapa pb-chapa-fichas' }, icono('moneda', 2), n.fichas);
  n.cajaReloj = PB.crea('div', { className: 'pb-reloj' }, icono('reloj', 1), n.reloj);
  n.barraCaos = PB.crea('div', { className: 'pb-barra pb-barra-caos' }, icono('caos', 1), PB.crea('span', {}, n.caos));
  n.flecha = PB.crea('div', { className: 'pb-flecha', hidden: true });
  const pausa = PB.crea('button', { type: 'button', className: 'pb-pausa', ariaLabel: tr('Pausa'), onclick: acciones.pausa }, PB.crea('i'), PB.crea('i'));
  const caja = PB.crea('div', { className: 'pb-hud' },
    PB.crea('div', { className: 'pb-hud-fila' },
      PB.crea('div', { className: 'pb-chapa' }, icono('planta', 1), n.planta), n.cajaReloj, n.cajaFichas, pausa),
    PB.crea('div', { className: 'pb-hud-fila pb-hud-barras' },
      PB.crea('div', { className: 'pb-barra pb-barra-sala' }, icono('ascensorHud', 1), PB.crea('span', {}, n.sala, n.umbral)), n.barraCaos),
    PB.crea('div', { className: 'pb-hud-fila pb-hud-puntos' }, n.puntos, n.combo), n.flecha);
  capa.append(caja);
  let franja = 0;   // dónde acaba el marcador (px CSS): se mide una vez y otra tras cada cambio de tamaño
  const mide = () => { franja = 0; };
  window.addEventListener('resize', mide);
  // cambia un texto o un estilo solo si es distinto del que había
  function pon(clave, valor, fn) { if (antes[clave] !== valor) { antes[clave] = valor; fn(valor); } }
  const pct = v => Math.max(0, Math.min(100, v * 100)).toFixed(1) + '%';
  function reloj(f) {
    const s = Math.max(0, Math.ceil(f.reloj));
    pon('reloj', s, v => { n.reloj.textContent = v; });
    pon('estadoReloj', f.relojParado ? 'pb-verde' : s <= 10 ? 'pb-prisa' : '', v => { n.cajaReloj.className = 'pb-reloj ' + v; });
  }
  function barras(f) {
    pon('sala', pct(f.sala.barra), v => { n.sala.style.width = v; });
    pon('umbral', pct(f.sala.umbral), v => { n.umbral.style.left = v; });
    pon('abierta', f.sala.abierta, v => n.sala.classList.toggle('pb-abierta', v));
    const caos = f.caos.activo ? f.caos.quedan / Math.max(0.01, f.caos.duracion) : f.caos.barra / f.caos.umbral;
    pon('caos', pct(caos), v => { n.caos.style.width = v; });
    pon('caosActivo', f.caos.activo, v => n.barraCaos.classList.toggle('pb-activo', v));
  }
  return {
    // foto del dominio; arriba = la y del mundo arriba de la vista
    pinta(f, arriba) {
      reloj(f); barras(f);
      pon('planta', f.planta, v => { n.planta.textContent = v; });
      pon('fichas', f.fichas, v => { n.fichas.textContent = PB.miles(v); });
      pon('puntos', f.puntos, v => { n.puntos.textContent = PB.miles(v); });
      pon('combo', f.multiplicador > 1 ? '×' + f.multiplicador.toFixed(1).replace('.', ',') : '', v => { n.combo.textContent = v; });
      pon('flecha', f.escalera.abierta && f.escalera.fondo < arriba, v => { n.flecha.hidden = !v; });
    },
    get fichas() { return n.cajaFichas; },
    franja: () => franja || (franja = caja.getBoundingClientRect().bottom),
    quita() { caja.remove(); window.removeEventListener('resize', mide); },
  };
};

;
// Fans of Pinball · adaptador · VENTANAS: las ventanas del juego (mejoras, resultado, pausa, avisos). Una a la vez, encima de todo; el velo
// no deja pasar los toques, así que ninguno se pierde ni acciona una pala. Cerrarla por cualquier camino llama a su alCerrar.
'use strict';
PB.ventanas = (() => {
  let velo = null, alCerrar = null;
  const yo = {
    // { clase, titulo, cuerpo: [elementos], botones: [{ texto, clase, alPulsar }], alCerrar }
    abre(d) {
      yo.cierra();
      alCerrar = d.alCerrar || null;
      const botones = (d.botones || []).map(b => PB.crea('button', { type: 'button', className: 'pb-boton ' + (b.clase || 'pb-naranja'), textContent: b.texto,
        onclick: () => { if (PB.sonido) PB.sonido.toca('boton'); if (!b.queda) yo.cierra(); if (b.alPulsar) b.alPulsar(); } }));
      const hoja = PB.crea('section', { className: 'pb-hoja ' + (d.clase || '') },
        d.titulo ? PB.crea('h2', { className: 'pb-titulo', textContent: d.titulo }) : '', ...(d.cuerpo || []),
        botones.length ? PB.crea('div', { className: 'pb-fila' }, ...botones) : '');
      velo = PB.crea('div', { className: 'pb-ventana' }, hoja);
      velo.addEventListener('pointerdown', e => e.stopPropagation());
      PB.capa().append(velo);
      return hoja;
    },
    cierra() {
      if (!velo) return;
      velo.remove(); velo = null;
      const f = alCerrar; alCerrar = null;
      if (f) f();
    },
    get abierta() { return Boolean(velo); },
  };
  return yo;
})();

;
// Fans of Pinball · adaptador · GUÍA (el primer minuto, PROTOTIPO.md): Lola habla SOLO antes de que se mueva la bola, con un globo y una
// frase de 8 palabras como mucho; mientras, dos manos laten a cada lado. El primer toque (en cualquier mitad) quita el globo, suelta la
// bola y ese mismo toque ya sube la pala: ninguno se pierde. Durante el juego no hay texto de ayuda: flechas y luces.
'use strict';
PB.creaGuia = capa => {
  const frase = PB.crea('p');
  const globo = PB.crea('div', { className: 'pb-globo', hidden: true }, PB.crea('b', { textContent: 'LOLA' }), frase);
  const mano = lado => PB.crea('div', { className: 'pb-mano pb-mano-' + lado, hidden: true }, PB.imagen(AJUSTES.arte.imagenes[lado === 'izq' ? 'palaIzquierda' : 'palaDerecha'], 2));
  const manos = [mano('izq'), mano('der')];
  capa.append(globo, ...manos);
  return {
    // frase ya en español (se traduce aquí); '' = solo las manos
    muestra(texto) {
      frase.textContent = texto ? tr(texto) : '';
      globo.hidden = !texto;
      for (const m of manos) m.hidden = false;
    },
    oculta() { globo.hidden = true; for (const m of manos) m.hidden = true; },
    get visible() { return !manos[0].hidden; },
    quita() { globo.remove(); for (const m of manos) m.remove(); },
  };
};

;
// Fans of Pinball · adaptador · EFECTOS («jugo», PROTOTIPO.md): convierte los eventos del dominio en lo que se siente: parón de golpe (★1,
// con bucle.paron), cifras que saltan (★2), sonido que sube con el combo (★3), fichas que vuelan al contador (★4), temblor (★5),
// vibración (★6), destello blanco del golpeado y piezas que saltan (7), bola aplastada (8), CAOS con letrero gordo (9), letreros de combo
// (10) y cámara lenta en «¡por los pelos!» y en el último golpe al jefe (12). Y lo de la mesa con decorado grande: máquinas de café
// encendidas, patada de los rebotadores, papeles de la fotocopiadora, el aviso de la tienda sin fichas y las posturas cómicas del héroe
// (golpes y rebotes que las disparan). Una tabla tipo de evento → qué hace (sin switch).
'use strict';
PB.creaEfectos = ({ jugo, bucle, camara, pintor, particulas, cifras, sonido, sp, hud, posCss, posturas, golpeFuerte }) => {
  const J = jugo, img = sp.img;
  let combo = 0;
  const cifra = (e, texto, clase) => { const p = posCss(e.x, e.y); cifras.salta(texto, p.x, p.y, combo, clase); };
  function fichas(e, n) {
    const p = posCss(e.x, e.y);
    for (let i = 0; i < Math.min(3, n); i++) setTimeout(() => cifras.vuela(p.x + i * 6, p.y, hud.fichas, () => sonido.toca('ficha')), i * 60);
  }
  const piezas = { vasija: () => img.macetaRota, cofre: () => img.cofreAbierto, caja: () => img.cajabotin, cubito: () => img.cubito, cafe: () => img.cafe };
  const TABLA = {
    golpe(e) {
      pintor.destella(e.x, e.y); pintor.aplasta(e.x, e.y); posturas.rebote(e.x, e.y, e.fuerte);
      cifra(e, String(e.dano), e.critico ? 'pb-critico' : '');
      if (!e.fuerte) return sonido.toca('golpe', combo);
      bucle.paron(J.paron.fuerte); camara.tiembla(J.temblor.fuerte); sonido.toca('fuerte'); sonido.vibra(J.vibra.fuerte);
    },
    rompe(e) {
      bucle.paron(J.paron.rompe); camara.tiembla(J.temblor.rompe); sonido.toca('rompe', combo);
      particulas.estalla((piezas[e.clase] || piezas.vasija)(), e.x, e.y, J.particulas.piezas);
      if (e.puntos) cifra({ x: e.x, y: e.y - 8 }, '+' + PB.miles(e.puntos), 'pb-puntos');
      if (e.fichas) fichas(e, e.fichas);
    },
    cofre(e) { sonido.toca('cofre'); cifra({ x: e.x + 10, y: e.y }, '+' + e.segundos + ' s', 'pb-tiempo'); fichas(e, 3); },
    enemigo_vencido(e) {
      bucle.paron(J.paron.vence); sonido.toca('vence', combo); sonido.vibra(J.vibra.vence); camara.tiembla(J.temblor.rompe);
      particulas.estalla(img.becario, e.x, e.y, J.particulas.piezas, 110, 6);
      cifra({ x: e.x, y: e.y - 10 }, '+' + PB.miles(e.puntos), 'pb-puntos');
      cifra({ x: e.x + 12, y: e.y + 4 }, '+' + e.segundos + ' s', 'pb-tiempo');
      fichas(e, e.fichas);
    },
    pala(e) { sonido.toca('pala'); sonido.vibra(J.vibra.pala); pintor.aplasta(e.x, e.y); posturas.pala(e.x, e.y, e.fuerza >= golpeFuerte); },
    seta(e) { pintor.destella(e.x, e.y); pintor.aplasta(e.x, e.y); posturas.rebote(e.x, e.y, false); sonido.toca('seta', combo); particulas.estalla(img.dianaEncendida, e.x, e.y, 3, 60, 3, 0); },
    maquina(e) {
      pintor.aplasta(e.x, e.y); posturas.rebote(e.x, e.y, false); sonido.toca('seta', combo); camara.tiembla(J.temblor.rompe);
      particulas.estalla(img.maquinaEncendida, e.x, e.y - 6, 3, 70, 3, 0);
    },
    rebotador(e) { pintor.aplasta(e.x, e.y); posturas.rebote(e.x, e.y, false); sonido.toca('golpe', combo); sonido.vibra(J.vibra.pala); },
    fotocopia(e) {
      pintor.fotocopia(); sonido.toca('cofre'); particulas.estalla(img.papel, e.x + 6, e.y, J.particulas.papeles, 130, 6, 0.35);
      cifra({ x: e.x, y: e.y - 14 }, '+' + PB.miles(e.puntos), 'pb-puntos');
      if (e.fichas) fichas(e, e.fichas);
    },
    tienda_entra() { sonido.toca('mejora'); },
    tienda_sin_fichas(e) { sonido.toca('aviso'); cifra({ x: e.x + 30, y: e.y + 16 }, tr('¡Faltan {n} fichas!').replace('{n}', e.faltan), 'pb-menos'); },
    bola_perdida(e) { sonido.toca('pierde'); sonido.vibra(J.vibra.pierde); if (e.segundos) cifra({ x: 90, y: e.y - 30 }, '−' + e.segundos + ' s', 'pb-menos'); },
    caos_empieza() { cifras.letrero(tr('¡CAOS!'), 'pb-naranja', 1.4); sonido.toca('caos'); sonido.vibra(J.vibra.caos); camara.tiembla(J.temblor.explosion); },
    escalera_abierta() { cifras.letrero(tr('¡ASCENSOR ABIERTO!'), 'pb-verde', 1.2); sonido.toca('abierta'); },
    escalera_entra(e) { sonido.toca('escalera'); if (e.expres) cifras.letrero(tr('¡EXPRÉS!') + ' +5 s', 'pb-azul', 1); },
    por_los_pelos(e) { bucle.camaraLenta(e.camaraLenta, e.factor); cifras.letrero(tr('¡POR LOS PELOS!'), 'pb-rojo', 1.2); sonido.toca('pelos'); },
    jefe_aviso() { sonido.toca('aviso'); },
    pala_congelada() { sonido.toca('hielo'); },
    jefe_golpe(e) { pintor.destella(e.x, e.y); cifra(e, String(Math.round(e.dano)), 'pb-critico'); sonido.toca('fuerte'); camara.tiembla(J.temblor.rompe); },
    jefe_vencido(e) {
      bucle.camaraLenta(e.camaraLenta, e.factor); bucle.paron(J.paron.jefe); camara.tiembla(J.temblor.explosion);
      pintor.explota(e.x, e.y, 30); particulas.anillo(img.dianaEncendida, e.x, e.y, 16, 160); particulas.estalla(img.moneda, e.x, e.y, 14, 160, 6);
      sonido.toca('jefe'); cifras.letrero(tr('¡SURVIVALBOT VENCIDO!'), 'pb-naranja', 2); fichas(e, 3);
    },
    mejora() { sonido.toca('mejora'); },
    explosion(e) { pintor.explota(e.x, e.y, e.radio); particulas.anillo(img.dianaEncendida, e.x, e.y, J.particulas.chispas); camara.tiembla(J.temblor.explosion); sonido.toca('explosion'); },
    salvabolas(e) { cifra({ x: e.x, y: e.y - 20 }, tr('¡SALVADA!'), 'pb-tiempo'); },
    fichaje(e) { cifra(e, '−' + e.segundos + ' s', 'pb-menos'); },
    jefe_nucleo() { cifras.letrero(tr('¡NÚCLEO ABIERTO!'), 'pb-amarillo', 1); },
    rampa() { sonido.toca('abierta'); },
  };
  // los letreros de combo al pasar de ×10, ×20 y ×30 golpes seguidos
  function letreroCombo(nuevo) {
    for (const n of J.combo.letreros) if (combo < n && nuevo >= n) cifras.letrero(tr('¡×{n}!').replace('{n}', n), 'pb-amarillo', 0.8);
    combo = nuevo;
  }
  return {
    procesa(eventos, foto) {
      letreroCombo(foto.combo);
      for (const e of eventos) if (TABLA[e.tipo]) TABLA[e.tipo](e);
    },
    reinicia() { combo = 0; },
  };
};

;
// Fans of Pinball · adaptador · GESTOR DE PANTALLAS (como el de Tiny): cada pantalla se apunta sola con PB.pantallas.registra({ id, … })
// al cargarse; solo hay una a la vista: ve(id, datos) saca la actual (sale) y mete la nueva (entra). El bucle le pasa cada paso de física
// y cada pintado. Una pantalla: { id, enPartida?, entra(datos), sale(), paso(dt, entrada), pinta(alfa, dt), estado()? }.
'use strict';
PB.creaGestorPantallas = () => {
  const pantallas = new Map(), OBLIGATORIAS = ['entra', 'sale', 'paso', 'pinta'];
  let actual = null;
  return {
    registra(p) {
      const falta = OBLIGATORIAS.filter(f => typeof p[f] !== 'function');
      if (!p.id || falta.length || pantallas.has(p.id)) throw new Error('Fans of Pinball: pantalla mal apuntada: ' + p.id + ' ' + falta.join(', '));
      pantallas.set(p.id, p);
    },
    ids: () => [...pantallas.keys()],
    get actual() { return actual ? actual.id : ''; },
    // cambia de pantalla: ok(id) o error('pantalla_desconocida')
    ve(id, datos) {
      const nueva = pantallas.get(id);
      if (!nueva) return PB.error('pantalla_desconocida', { id });
      if (actual) actual.sale();
      PB.ventanas.cierra();
      actual = nueva;
      nueva.entra(datos || {});
      return PB.ok(id);
    },
    paso(dt, entrada) { if (actual) actual.paso(dt, entrada); },
    pinta(alfa, dt) { if (actual) actual.pinta(alfa, dt); },
    enPartida: () => Boolean(actual && actual.enPartida && actual.enPartida()),
    estado: () => ({ pantalla: actual ? actual.id : '', ...(actual && actual.estado ? actual.estado() : {}) }),
  };
};
PB.pantallas = PB.creaGestorPantallas();

;
// Fans of Pinball · adaptador · VENTANA DE MEJORAS: elegir 1 de 3 tras cada ascensor (PROTOTIPO.md, «Mejoras de partida»): cartas grandes
// con su icono, nombre, texto de una línea y la rareza con su color (común verde, rara azul, épica naranja; nada de lila ni gris), y el
// botón de barajar (uno gratis por partida). Las cartas no aceptan toques en sus primeras décimas: un pulgar que seguía apretando la
// pala no elige sin querer.
'use strict';
PB.ventanaMejoras = (() => {
  const RAREZA = { comun: 'Común', rara: 'Rara', epica: 'Épica' };
  const ESPERA_MS = 350;
  function carta(m, i, alElegir) {
    const icono = PB.imagen(AJUSTES.arte.mejoras[m.id] || AJUSTES.arte.mejoras.pala_acero, 2, 'pb-icono-mejora');
    return PB.crea('button', { type: 'button', className: 'pb-mejora pb-' + m.rareza, onclick: () => alElegir(i) },
      icono,
      PB.crea('b', { textContent: tr(m.nombre) }),
      PB.crea('small', { textContent: tr(m.texto) }),
      PB.crea('em', { textContent: tr(RAREZA[m.rareza]) + (m.tiene ? ' · ' + tr('Nivel {n}').replace('{n}', m.tiene + 1) : '') }));
  }
  function abre(foto, acciones) {
    const desde = performance.now(), lista = PB.crea('div', { className: 'pb-mejoras' });
    const elige = i => {
      if (performance.now() - desde < ESPERA_MS) return;
      PB.ventanas.cierra();
      acciones.elige(i);
    };
    const pinta = f => { lista.replaceChildren(...f.oferta.map((m, i) => carta(m, i, elige))); };
    pinta(foto);
    const hoja = PB.ventanas.abre({
      clase: 'pb-hoja-mejoras', titulo: tr('ELIGE UNA MEJORA'), cuerpo: [lista],
      botones: [{ texto: tr('BARAJAR') + ' (' + foto.barajar + ')', clase: 'pb-azul', queda: true, alPulsar: () => {
        const f = acciones.baraja();
        if (!f) return;
        pinta(f);
        boton.textContent = tr('BARAJAR') + ' (' + f.barajar + ')';
        boton.disabled = f.barajar <= 0;
      } }],
    });
    const boton = hoja.querySelector('.pb-azul');
    boton.disabled = foto.barajar <= 0;
  }
  return { abre };
})();

;
// Fans of Pinball · adaptador · VENTANA DE LA TIENDA DE LOLA: se abre cuando la bola entra en la tienda (fase «comprando» del dominio).
// Arriba, la cara de Lola (la de Swipe) con su frase y las fichas de la partida; debajo, 3 mejoras con su icono, nombre, texto corto,
// rareza (común verde, rara azul, épica naranja) y precio en fichas, cada una con su botón COMPRAR en verde (apagado si no llegan las
// fichas), y SALIR en azul. Botones de 48 px o más para el pulgar; los toques de las primeras décimas no cuentan (el pulgar que seguía
// en la pala no compra sin querer).
'use strict';
PB.ventanaTienda = (() => {
  const RAREZA = { comun: 'Común', rara: 'Rara', epica: 'Épica' };
  const ESPERA_MS = 350;
  function carta(m, i, fichas, alComprar) {
    const icono = PB.imagen(AJUSTES.arte.mejoras[m.id] || AJUSTES.arte.mejoras.pala_acero, 2, 'pb-icono-mejora');
    const llega = fichas >= m.precio;
    const precio = PB.crea('span', { className: 'pb-precio' }, PB.imagen(AJUSTES.arte.imagenes.moneda, 2, 'pb-icono'), PB.crea('b', { textContent: String(m.precio) }));
    const compra = PB.crea('button', { type: 'button', className: 'pb-boton pb-verde pb-comprar', textContent: tr('COMPRAR'), disabled: !llega, onclick: () => alComprar(i) });
    return PB.crea('div', { className: 'pb-mejora pb-articulo pb-' + m.rareza },
      icono,
      PB.crea('b', { textContent: tr(m.nombre) }),
      PB.crea('small', { textContent: tr(m.texto) }),
      PB.crea('em', { textContent: tr(RAREZA[m.rareza]) + (m.tiene ? ' · ' + tr('Nivel {n}').replace('{n}', m.tiene + 1) : '') }),
      PB.crea('div', { className: 'pb-caja-precio' }, precio, compra));
  }
  // foto: la del dominio (foto.tienda.oferta y foto.fichas); acciones: { compra(i), sale() }
  function abre(foto, acciones) {
    const desde = performance.now(), listo = () => performance.now() - desde >= ESPERA_MS;
    const comprar = i => { if (!listo()) return; PB.ventanas.cierra(); acciones.compra(i); };
    const lola = PB.crea('div', { className: 'pb-lola' }, PB.imagen(AJUSTES.arte.imagenes.lola, 2, 'pb-cara-lola'),
      PB.crea('p', {}, PB.crea('b', { textContent: 'LOLA' }), tr('¡Bienvenido! ¿Qué te llevas?'),
        PB.crea('span', { className: 'pb-chapa pb-chapa-fichas' }, PB.imagen(AJUSTES.arte.imagenes.moneda, 2, 'pb-icono'), PB.crea('b', { textContent: PB.miles(foto.fichas) }))));
    const lista = PB.crea('div', { className: 'pb-mejoras' }, ...foto.tienda.oferta.map((m, i) => carta(m, i, foto.fichas, comprar)));
    PB.ventanas.abre({
      clase: 'pb-hoja-tienda', titulo: tr('TIENDA DE LOLA'), cuerpo: [lola, lista],
      botones: [{ texto: tr('SALIR'), clase: 'pb-azul', queda: true, alPulsar: () => { if (!listo()) return; PB.ventanas.cierra(); acciones.sale(); } }],
    });
  }
  return { abre };
})();

;
// Fans of Pinball · adaptador · VENTANA DE RESULTADO (PROTOTIPO.md, «Pantalla de fin de partida»): planta y puntos grandes, las fichas que
// vuelan al contador (×2 si es la primera del día), el «te faltaron», la barra de la criatura más cerca de subir, el premio del capítulo,
// las misiones cumplidas y, en el sin fin, cuánto queda de semana. OTRA grande y naranja (de vuelta a la mesa al momento) y MENÚ pequeño.
// Sin desplazar ni leer de más.
'use strict';
PB.ventanaResultado = (() => {
  const t = (texto, n) => tr(texto).replace('{n}', PB.miles(n));
  function titulo(r) {
    if (r.resultado === 'victoria') return tr('¡CAPÍTULO SUPERADO!');
    if (r.nuevoRecord) return tr('¡NUEVO RÉCORD!');
    return tr('¡SE ACABÓ EL TIEMPO!');
  }
  function faltan(r) {
    const f = r.faltan;
    if (!f) return '';
    if (f.jefe) return f.plantas === 1 ? tr('Te faltó 1 planta para el jefe') : t('Te faltaron {n} plantas para el jefe', f.plantas);
    if (f.plantas) return f.plantas === 1 ? tr('Te faltó 1 planta para tu récord') : t('Te faltaron {n} plantas para tu récord', f.plantas);
    return t('Te faltaron {n} puntos para tu récord', f.puntos);
  }
  function criatura(r) {
    const c = r.criatura;
    if (!c) return '';
    const nombre = AJUSTES.criaturas.lista[c.id].nombre, texto = c.falta > 0
      ? t('Te faltan {n} fichas para', c.falta) + ' ' + nombre + ' ' + tr('nivel {n}').replace('{n}', c.siguiente)
      : nombre + ': ' + tr('¡ya puedes subirla de nivel!');
    const barra = PB.crea('span', { className: 'pb-barra-nivel' }, PB.crea('i', { style: 'width:' + Math.min(100, (1 - c.falta / c.precio) * 100).toFixed(0) + '%' }));
    return PB.crea('div', { className: 'pb-casi' }, PB.crea('p', { textContent: texto }), barra);
  }
  function semana() {
    const ms = PB.app.clasificacion.lee().valor.cierraEn, d = Math.floor(ms / 86400000), h = Math.floor(ms % 86400000 / 3600000);
    return tr('La semana cierra en {d} d {h} h').replace('{d}', d).replace('{h}', h);
  }
  // el contador de fichas que sube mientras las fichas vuelan
  function contador(r) {
    const n = PB.crea('b', { textContent: PB.miles(r.fichasTotal - r.fichasGanadas) });
    const caja = PB.crea('div', { className: 'pb-chapa pb-chapa-fichas' }, PB.imagen(AJUSTES.arte.imagenes.moneda, 2, 'pb-icono'), n);
    let mostradas = r.fichasTotal - r.fichasGanadas;
    const paso = Math.max(1, Math.ceil(r.fichasGanadas / 20)), fin = r.fichasTotal;
    const sube = setInterval(() => {
      mostradas = Math.min(fin, mostradas + paso); n.textContent = PB.miles(mostradas);
      caja.classList.remove('pb-late'); void caja.offsetWidth; caja.classList.add('pb-late');
      if (mostradas >= fin) clearInterval(sube);
    }, 45);
    return caja;
  }
  function lineas(r) {
    const l = [];
    const extra = r.multiplicador > 1 ? ' ×' + r.multiplicador + ' ' + tr('primera del día') : '';
    l.push(PB.crea('p', { className: 'pb-ganadas', textContent: '+' + PB.miles(r.fichasGanadas) + ' ' + tr('fichas') + extra }));
    const f = faltan(r);
    if (f) l.push(PB.crea('p', { className: 'pb-falto', textContent: f }));
    if (r.premio) l.push(PB.crea('p', { className: 'pb-premio', textContent: tr('¡JunkCoon se une a tu equipo!') + ' +' + r.premio.fichas + ' ' + tr('fichas') }),
      PB.crea('p', { className: 'pb-pronto', textContent: tr('Capítulo 2: Cementerio de juegos, pronto') }));
    for (const m of r.misiones) l.push(PB.crea('p', { className: 'pb-mision-ok', textContent: tr('¡Misión!') + ' ' + tr(m.txt) + ' +' + m.r }));
    const c = criatura(r);
    if (c) l.push(c);
    if (r.modo === 'sinfin') l.push(PB.crea('p', { className: 'pb-semana', textContent: semana() }));
    return l;
  }
  function abre(r, acciones) {
    const grande = PB.crea('div', { className: 'pb-marca' },
      PB.crea('div', {}, PB.crea('small', { textContent: tr('PLANTA') }), PB.crea('b', { textContent: r.planta })),
      PB.crea('div', {}, PB.crea('small', { textContent: tr('PUNTOS') }), PB.crea('b', { textContent: PB.miles(r.puntos) })));
    PB.ventanas.abre({
      clase: 'pb-hoja-resultado' + (r.nuevoRecord || r.resultado === 'victoria' ? ' pb-fiesta' : ''), titulo: titulo(r),
      cuerpo: [grande, contador(r), ...lineas(r)],
      botones: [{ texto: tr('OTRA'), clase: 'pb-naranja pb-grande', alPulsar: acciones.otra }, { texto: tr('MENÚ'), clase: 'pb-azul pb-pequeno', alPulsar: acciones.menu }],
    });
  }
  return { abre };
})();

;
// Fans of Pinball · adaptador · VENTANA DE PAUSA: SEGUIR (con cuenta atrás 3, 2, 1 para recolocar los pulgares), el sonido y la vibración
// (se guardan en la partida) y SALIR al menú. Sale con el botón de pausa, al ocultarse la app y tras un salto largo del reloj.
'use strict';
PB.ventanaPausa = (() => {
  const texto = (nombre, si) => tr(nombre) + ': ' + (si ? tr('SÍ') : tr('NO'));
  function abre(acciones) {
    const s = PB.app.sonido;
    const sonido = PB.crea('button', { type: 'button', className: 'pb-boton pb-verde', textContent: texto('SONIDO', !s.apagado) });
    sonido.onclick = () => { s.alterna(); sonido.textContent = texto('SONIDO', !s.apagado); sonido.classList.toggle('pb-amarillo', s.apagado); };
    const vibra = PB.crea('button', { type: 'button', className: 'pb-boton pb-verde', textContent: texto('VIBRACIÓN', !s.sinVibrar) });
    vibra.onclick = () => { s.alternaVibrar(); vibra.textContent = texto('VIBRACIÓN', !s.sinVibrar); vibra.classList.toggle('pb-amarillo', s.sinVibrar); s.vibra(30); };
    PB.ventanas.abre({
      clase: 'pb-hoja-pausa', titulo: tr('PAUSA'), cuerpo: [PB.crea('div', { className: 'pb-columna' }, sonido, vibra)],
      botones: [{ texto: tr('SEGUIR'), clase: 'pb-naranja pb-grande', alPulsar: acciones.seguir }, { texto: tr('SALIR'), clase: 'pb-azul', alPulsar: acciones.salir }],
    });
  }
  return { abre };
})();

;
// Fans of Pinball · adaptador · PANTALLA DE MENÚ: el botón grande JUGAR (la historia; el sin fin cuando está abierto, con la historia de
// segundo botón), tu criatura líder de cara y centrada, las fichas, el récord, la racha de días, el letrero de la primera partida del
// día, las 3 misiones del día y EQUIPO. La primera vez que se abre el juego solo hay título y JUGAR (PROTOTIPO.md, «El primer minuto»).
// Al volver otro día, la ventana de la racha con su premio.
'use strict';
(() => {
  let caja = null;
  const app = () => PB.app;
  const ficha = (clase, ...hijos) => PB.crea('div', { className: 'pb-chapa ' + clase }, ...hijos);
  function cabecera(D) {
    const lider = D.equipo[0], arte = AJUSTES.arte.criaturas[lider];
    return PB.crea('div', { className: 'pb-menu-arriba' },
      ficha('pb-chapa-fichas', PB.imagen(AJUSTES.arte.imagenes.moneda, 2, 'pb-icono'), PB.crea('b', { textContent: PB.miles(D.fichas) })),
      ficha('pb-chapa-racha', PB.crea('b', { textContent: D.racha.dias > 1 ? tr('Racha: {n} días').replace('{n}', D.racha.dias) : tr('Racha: 1 día') })),
      PB.crea('div', { className: 'pb-carta pb-lider' }, PB.imagen(AJUSTES.arte.imagenes[arte.carta], 2), PB.crea('b', { textContent: AJUSTES.criaturas.lista[lider].nombre })));
  }
  function misiones() {
    const filas = app().diario.misiones().map(m => PB.crea('li', { className: m.cobrada ? 'pb-hecha' : '' },
      PB.crea('span', { textContent: tr(m.txt) }), PB.crea('i', { style: 'width:' + Math.round(m.prog / m.goal * 100) + '%' }),
      PB.crea('b', { textContent: m.cobrada ? tr('HECHA') : m.prog + '/' + m.goal + ' · +' + m.r })));
    return PB.crea('section', { className: 'pb-misiones' }, PB.crea('h3', { textContent: tr('MISIONES DEL DÍA') }), PB.crea('ul', {}, ...filas));
  }
  const ve = (id, datos) => () => { app().sonido.despierta(); app().sonido.toca('boton'); PB.pantallas.ve(id, datos); };
  function botones(D) {
    const sinfin = D.sinfinAbierto;
    const jugar = PB.crea('button', { type: 'button', className: 'pb-boton pb-naranja pb-jugar', textContent: tr('JUGAR'), onclick: ve('partida', { modo: sinfin ? 'sinfin' : 'historia' }) });
    const fila = PB.crea('div', { className: 'pb-fila' }, PB.crea('button', { type: 'button', className: 'pb-boton pb-azul', textContent: tr('EQUIPO'), onclick: ve('equipo') }));
    if (sinfin) fila.prepend(PB.crea('button', { type: 'button', className: 'pb-boton pb-verde', textContent: tr('HISTORIA'), onclick: ve('partida', { modo: 'historia' }) }));
    return [jugar, fila];
  }
  function datosDeVolver(D) {
    const l = [];
    if (app().diario.esPrimeraDelDia) l.push(PB.crea('p', { className: 'pb-doble', textContent: tr('Primera partida del día: fichas ×2') }));
    if (D.sinfinAbierto) l.push(PB.crea('p', { className: 'pb-record', textContent: tr('Récord: planta {p} · {n} puntos').replace('{p}', D.record.planta).replace('{n}', PB.miles(D.record.puntos)) }));
    else l.push(PB.crea('p', { className: 'pb-record', textContent: tr('Historia: capítulo Oficinas') + (D.historia.mejorPlanta ? ' · ' + tr('mejor planta {n}').replace('{n}', D.historia.mejorPlanta) : '') }));
    return l;
  }
  function racha() {
    const d = app().diario;
    if (!d.rachaDisponible || app().sesion.datos.partidas === 0) return;
    const r = d.racha();
    PB.ventanas.abre({
      clase: 'pb-hoja-racha', titulo: tr('RACHA: DÍA {n}').replace('{n}', r.dias),
      cuerpo: [PB.imagen(AJUSTES.arte.imagenes.cofre, 3), PB.crea('p', { className: 'pb-ganadas', textContent: '+' + r.premio + ' ' + tr('fichas') })],
      botones: [{ texto: tr('COBRAR'), clase: 'pb-naranja pb-grande', alPulsar: () => { d.cobraRacha(); pinta(); } }],
    });
  }
  function pinta() {
    if (caja) caja.remove();
    const D = app().sesion.datos, primera = D.partidas === 0;
    const titulo = PB.crea('h1', { className: 'pb-logo', textContent: 'FANS OF PINBALL' });
    caja = primera
      ? PB.crea('section', { className: 'pb-menu pb-menu-primera' }, titulo, ...botones(D).slice(0, 1))
      : PB.crea('section', { className: 'pb-menu' }, cabecera(D), titulo, ...datosDeVolver(D), ...botones(D), misiones());
    PB.capa().append(caja);
  }
  PB.pantallas.registra({
    id: 'menu',
    entra() { pinta(); racha(); if (typeof REPORTE !== 'undefined') REPORTE.activar({}); },
    sale() { if (caja) caja.remove(); caja = null; },
    paso() {},
    pinta() {},
  });
})();

;
// Fans of Pinball · adaptador · PANTALLA DE EQUIPO: una carta por criatura (de cara y centrada, con su nivel y su poder), SUBIR con fichas
// (verde; si no llegan, dice cuántas faltan) y LÍDER (la primera bola). JunkCoon sale en silueta hasta vencer al jefe (casi-desbloqueo).
'use strict';
(() => {
  let caja = null;
  const app = () => PB.app;
  function botonSubir(id, D) {
    const precio = PB.progreso.coste(AJUSTES, D.niveles[id]);
    if (precio === null) return PB.crea('span', { className: 'pb-maximo', textContent: tr('NIVEL MÁXIMO') });
    const llega = D.fichas >= precio;
    return PB.crea('button', { type: 'button', className: 'pb-boton ' + (llega ? 'pb-verde' : 'pb-amarillo'),
      textContent: llega ? tr('SUBIR') + ' · ' + PB.miles(precio) : tr('Faltan {n}').replace('{n}', PB.miles(precio - D.fichas)),
      onclick: () => {
        const r = app().casos.subeNivel(id);
        app().sonido.toca(r.ok ? 'mejora' : 'boton');
        pinta();
      } });
  }
  function carta(id, D) {
    const c = AJUSTES.criaturas.lista[id], tiene = D.desbloqueadas.includes(id), lider = D.equipo[0] === id;
    const img = PB.imagen(AJUSTES.arte.imagenes[AJUSTES.arte.criaturas[id].carta], 2, tiene ? '' : 'pb-silueta');
    const pie = tiene
      ? [PB.crea('em', { textContent: tr('Nivel {n}').replace('{n}', D.niveles[id]) }), PB.crea('small', { textContent: tr(c.texto) }), botonSubir(id, D),
        lider ? PB.crea('span', { className: 'pb-es-lider', textContent: tr('LÍDER') }) : PB.crea('button', { type: 'button', className: 'pb-boton pb-azul', textContent: tr('PONER DE LÍDER'),
          onclick: () => { app().casos.ponLider(id); pinta(); } })]
      : [PB.crea('small', { textContent: tr('Vence a SurvivalBot para desbloquearla') })];
    return PB.crea('article', { className: 'pb-carta' + (lider ? ' pb-lider' : '') }, img, PB.crea('b', { textContent: tiene ? c.nombre : '???' }), ...pie);
  }
  function pinta() {
    if (caja) caja.remove();
    const D = app().sesion.datos;
    caja = PB.crea('section', { className: 'pb-menu pb-equipo' },
      PB.crea('div', { className: 'pb-menu-arriba' }, PB.crea('div', { className: 'pb-chapa pb-chapa-fichas' }, PB.imagen(AJUSTES.arte.imagenes.moneda, 2, 'pb-icono'), PB.crea('b', { textContent: PB.miles(D.fichas) }))),
      PB.crea('h2', { className: 'pb-titulo', textContent: tr('EQUIPO') }),
      PB.crea('div', { className: 'pb-cartas' }, ...Object.keys(AJUSTES.criaturas.lista).map(id => carta(id, D))),
      PB.crea('button', { type: 'button', className: 'pb-boton pb-azul', textContent: tr('VOLVER'), onclick: () => PB.pantallas.ve('menu') }));
    PB.capa().append(caja);
  }
  PB.pantallas.registra({ id: 'equipo', entra: pinta, sale() { if (caja) caja.remove(); caja = null; }, paso() {}, pinta() {} });
})();

;
// Fans of Pinball · adaptador · PANTALLA DE PARTIDA: la mesa. Crea la partida con el caso de uso «empezar», le da los pasos de física con
// los pulgares, pinta con la cámara y el pintor, y pasa los eventos a los efectos (jugo) y al marcador. La bola espera al primer toque
// (y Lola habla antes, si toca); al subir al ascensor, cartel de planta y la ventana de mejoras; al meter la bola en la tienda de Lola,
// la ventana de la tienda; al acabar, el caso «terminar» y la
// ventana de resultado. Pausa arriba (y sola al salir de la app): el botón «!» de reportes de core se para en partida y vuelve en la pausa.
// Lo que necesita lo encuentra en PB.app (lo compone principal.js).
'use strict';
(() => {
  const K = () => AJUSTES.arte.pxPorUnidad;
  let p = null, foto = null, primeraSala = true, cam = { x: 0, y: 0 }, piezas = null, espera = false, modo = 'historia', cuenta = null, fin = false, enPausa = false, cerrojo = null;
  const app = () => PB.app;
  const reporte = activo => { if (typeof REPORTE === 'undefined') return; if (activo) REPORTE.activar({ captura: () => app().lienzo.captura(), datos: () => ({ planta: foto && foto.planta, modo }) }); else REPORTE.parar(); };
  const medidor = activo => { if (typeof RENDIMIENTO === 'undefined') return; if (activo) RENDIMIENTO.activar(); else RENDIMIENTO.parar(); };
  function pideLuz() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { cerrojo = l; }).catch(() => null); } catch (e) { cerrojo = null; } }
  function sueltaLuz() { if (cerrojo) cerrojo.release().catch(() => null); cerrojo = null; }
  const posCss = (x, y) => app().lienzo.aCss(app().fondo.lx(x) - cam.x, app().fondo.ly(y) - cam.y);
  function monta() {
    const a = app(), capa = PB.capa();
    const hud = PB.creaHud(capa, { pausa: () => pausa() });
    const cifras = PB.creaCifras(capa, AJUSTES.jugo), guia = PB.creaGuia(capa);
    const camara = PB.creaCamara(AJUSTES.jugo, AJUSTES.arte, AJUSTES.mesa);
    const efectos = PB.creaEfectos({ jugo: AJUSTES.jugo, bucle: a.bucle, camara, pintor: a.pintor, particulas: a.particulas, cifras, sonido: a.sonido, sp: a.sprites, hud, posCss,
      posturas: a.posturas, golpeFuerte: AJUSTES.fisica.golpeFuerte });
    return { hud, cifras, guia, camara, efectos };
  }
  function desmonta() {
    if (!piezas) return;
    piezas.hud.quita(); piezas.cifras.quita(); piezas.guia.quita();
    piezas = null;
  }
  // la bola espera al primer toque; Lola habla si tiene algo que decir en esta planta
  function aguarda(planta) {
    espera = true;
    piezas.guia.muestra(app().casos.frase(modo, planta));
  }
  function suelta() {
    if (!espera) return;
    espera = false;
    piezas.guia.oculta();
    app().sonido.despierta();
  }
  // lo que la pantalla hace con algunos eventos (además del jugo); el resto, nada
  const CUENTA = { rompe: e => e.clase, cofre: () => null, enemigo_vencido: () => 'enemigo', caos_empieza: () => 'caos', escalera_entra: () => 'escalera' };
  const PANTALLA = {
    sala_empieza(e) {
      piezas.camara.pega();
      if (e.clase === 'jefe') piezas.cifras.letrero(tr('¡SURVIVALBOT!'), 'pb-rojo', 1.6);
      else piezas.cifras.letrero(tr('PLANTA {n}').replace('{n}', e.planta), e.clase === 'tesoro' ? 'pb-amarillo' : 'pb-azul', 1);
      if (primeraSala) { primeraSala = false; return; }   // la primera sala ya esperó (y Lola habló) al entrar
      if (app().casos.frase(modo, e.planta)) aguarda(e.planta);
    },
    escalera_entra(e) { piezas.cifras.letrero(tr('PLANTA {n}').replace('{n}', e.planta), 'pb-azul', 1.2); },
    fin(e) { termina(e); },
  };
  function apunta(eventos) {
    for (const e of eventos) {
      const c = CUENTA[e.tipo] && CUENTA[e.tipo](e);
      if (c && c in cuenta) cuenta[c] += 1;
      if (PANTALLA[e.tipo]) PANTALLA[e.tipo](e);
    }
  }
  function abreMejoras() {
    piezas.cifras.limpia();
    PB.ventanaMejoras.abre(p.foto(), {
      elige: i => { const r = p.eligeMejora(i); if (!r.ok) console.warn('Fans of Pinball: mejora', r.error); },
      baraja: () => { const r = p.baraja(); return r.ok ? p.foto() : null; },
    });
  }
  function abreTienda() {
    piezas.cifras.limpia();
    const avisa = r => { if (!r.ok) console.warn('Fans of Pinball: tienda', r.error); };
    PB.ventanaTienda.abre(p.foto(), { compra: i => avisa(p.compra(i)), sale: () => avisa(p.salTienda()) });
  }
  function termina(e) {
    fin = true;
    app().entrada.activa(false); medidor(false); reporte(true); sueltaLuz();
    const r = app().casos.termina({ modo, resultado: e.resultado, planta: e.planta, puntos: e.puntos, fichas: e.fichas, cuenta });
    app().sonido.toca('fin');
    setTimeout(() => PB.ventanaResultado.abre(r.valor, { otra: () => PB.pantallas.ve('partida', { modo }), menu: () => PB.pantallas.ve('menu') }), 700);
  }
  function seguir() {
    const c = piezas.cifras;
    [3, 2, 1].forEach((n, i) => setTimeout(() => c.letrero(String(n), 'pb-azul', 0.35), i * 400));
    setTimeout(() => { if (!piezas) return; enPausa = false; app().bucle.reanuda(); app().entrada.activa(true); reporte(false); pideLuz(); }, 1200);
  }
  function salir() {
    const f = p.foto();
    app().casos.termina({ modo, resultado: 'abandono', planta: f.planta, puntos: f.puntos, fichas: f.fichas, cuenta });
    PB.pantallas.ve('menu');
  }
  function pausa() {
    if (!p || fin || enPausa) return;
    if (PB.ventanas.abierta) { app().bucle.reanuda(); return; }   // con una ventana abierta la mesa ya está quieta: el bucle no se queda parado
    enPausa = true;
    app().bucle.pausa(); app().entrada.activa(false); reporte(true); sueltaLuz();
    PB.ventanaPausa.abre({ seguir, salir });
  }
  PB.pantallas.registra({
    id: 'partida',
    enPartida: () => Boolean(p) && !fin && !enPausa,
    entra({ modo: m = 'historia', planta }) {
      const a = app(), r = a.casos.empieza(m, planta ? { planta } : {});
      if (!r.ok) return PB.pantallas.ve('menu');
      const nueva = PB.Partida.nueva(AJUSTES, r.valor);
      p = nueva.valor; modo = m; fin = false; primeraSala = true; enPausa = false; foto = p.foto();
      cuenta = { vasija: 0, cofre: 0, enemigo: 0, caos: 0, escalera: 0 };
      PB.dev.usa(p);
      document.body.classList.add('pb-jugando');
      piezas = monta(); piezas.camara.pega(); a.particulas.vacia(); piezas.efectos.reinicia();
      aguarda(foto.planta);
      a.entrada.activa(true); a.bucle.reanuda(); reporte(false); medidor(true); pideLuz();
    },
    sale() {
      desmonta(); p = null; foto = null;
      document.body.classList.remove('pb-jugando');
      app().entrada.activa(false); medidor(false); sueltaLuz();
    },
    paso(dt, entrada) {
      if (!p || espera || fin || PB.ventanas.abierta) return;
      const fase = p.fase;
      if (fase === 'eligiendo') return abreMejoras();
      if (fase === 'comprando') return abreTienda();
      const eventos = p.paso(dt, entrada);
      if (!eventos.length) return;
      foto = p.foto();
      piezas.efectos.procesa(eventos, foto);
      apunta(eventos);
    },
    pinta(alfa, dt) {
      if (!p) return;
      const a = app(), f = p.foto();
      a.particulas.paso(dt); a.posturas.paso(f, dt);
      const techo = a.lienzo.deCss(0, piezas.hud.franja()).y / K();
      cam = piezas.camara.sigue(f, dt, a.lienzo, techo);
      a.pintor.pinta(f, cam, dt);
      a.lienzo.presenta();
      piezas.hud.pinta(f, cam.y / K() + techo);
      if (typeof RENDIMIENTO !== 'undefined' && RENDIMIENTO.dato) { RENDIMIENTO.dato('bolas', f.bolas.length); RENDIMIENTO.dato('particulas', a.particulas.vivas); }
    },
    estado: () => ({ fase: p ? p.fase : '', planta: foto ? foto.planta : 0, espera, enPausa, fin, jefe: Boolean(foto && foto.jefe), caos: Boolean(foto && foto.caos.activo) }),
  });
  // lo que otros piden a la partida: el primer toque, la franja del marcador y la pausa (botón, salir de la app o un salto largo)
  PB.partidaEnMesa = {
    alTocar: () => suelta(),
    franja: () => (piezas ? piezas.hud.franja() : 0),
    pausa: () => pausa(),
  };
})();

;
// Fans of Pinball · adaptador · DEV: los ganchos de prueba (PB.dev), como TN.dev de Tiny. Con ellos una prueba mueve la mesa sin dedos ni
// esperas: nueva({ semilla, modo… }) crea una partida, avanza(segundos, entrada) da pasos de física a mano con la misma entrada
// ({ izquierda, derecha }) y foto() lee lo que hay. Si la pantalla ya tiene su partida, usa(partida) hace que los ganchos trabajen
// sobre ella. Cada módulo puede añadir botones para el panel DEV con PB.dev.boton('texto', fn); la sección del panel la monta principal.js.
'use strict';
PB.dev = (() => {
  const botones = [];
  let partida = null;
  const boton = (texto, fn) => { botones.push([texto, fn]); };
  // una partida nueva con estas opciones (semilla 1 e historia si no se dice): PB.ok(partida) o el error del dominio
  function nueva(opciones = {}) {
    const r = PB.Partida.nueva(AJUSTES, { semilla: 1, ...opciones });
    if (r.ok) partida = r.valor;
    return r;
  }
  const usa = p => { partida = p; };
  // avanza `segundos` de física con la misma entrada en cada paso; devuelve todos los eventos
  function avanza(segundos, entrada = { izquierda: false, derecha: false }) {
    if (!partida) nueva();
    const n = Math.round(segundos * AJUSTES.simulacion.pasosPorSegundo), dt = 1 / AJUSTES.simulacion.pasosPorSegundo, eventos = [];
    for (let i = 0; i < n; i++) eventos.push(...partida.paso(dt, entrada));
    return eventos;
  }
  const foto = () => (partida ? partida.foto() : null);
  return { boton, botones: () => botones.slice(), nueva, usa, avanza, foto, get partida() { return partida; } };
})();

;
// Fans of Pinball · adaptador · PANEL DEV: la sección «Pinball» del panel DEV de core (UTILIDADES_JUEGO, solo en desarrollo y en la alfa)
// y los ganchos de prueba de la pantalla (PB.dev.ve, estado, llenaCaos, abreEscalera y subeEscalera (el ascensor), entraTienda, acaba).
// Con ellos, una prueba llega a la ventana de mejoras, a la tienda de Lola o al resultado sin jugar minutos. Toca el estado de la partida por dentro: SOLO para probar.
'use strict';
Object.assign(PB.dev, {
  ve: (id, datos) => PB.pantallas.ve(id, datos),
  estado: () => ({ ...PB.pantallas.estado(), fichas: PB.app.sesion.datos.fichas, pasos: PB.app.bucle.pasos }),
  interno: () => (PB.dev.partida ? PB.dev.partida.estadoInterno() : null),
  llenaCaos() { const s = PB.dev.interno(); if (s) PB.caos.llena(s, 1000); },
  abreEscalera() { const s = PB.dev.interno(); if (s && !s.sala.abierta) PB.marcador.abreEscalera(s); },
  // la bola entra ya por el ascensor (si hay una bola en la mesa)
  subeEscalera() {
    const s = PB.dev.interno(), b = s && s.bolas.find(x => x.vivo);
    if (!b || s.fase !== 'jugando') return false;
    if (!s.sala.abierta) PB.marcador.abreEscalera(s);
    PB.partida.entraEscalera(s, b);
    return true;
  },
  // la bola entra ya en la tienda de Lola, con `fichas` de la partida (si hay una bola en la mesa y la persiana está subida)
  entraTienda(fichas = 100) {
    const s = PB.dev.interno(), b = s && s.bolas.find(x => x.vivo && x.estado === 'mesa');
    if (!b || s.fase !== 'jugando' || s.sala.tienda !== 'lista') return false;
    s.fichas = Math.max(s.fichas, fichas);
    PB.tienda.entra(s, b);
    return true;
  },
  // se acaba el tiempo ahora (el resultado sale en el siguiente paso)
  acaba() { const s = PB.dev.interno(); if (s && s.fase === 'jugando') PB.partida.acaba(s, 'tiempo'); },
  fichas(n = 500) { PB.app.sesion.datos.fichas += n; PB.app.sesion.guarda(); },
});
// el nombre que busca el panel DEV de core (core/js/sistema/desarrollo.js): es suyo, no un global nuevo del juego
const UTILIDADES_JUEGO = (typeof NUCLEO !== 'undefined' && (NUCLEO.desarrollo || NUCLEO.alfa)) ? [{
  titulo: 'Pinball',
  pinta(caja) {
    const modo = () => (PB.app.sesion.datos.sinfinAbierto ? 'sinfin' : 'historia');
    const fijos = [
      ['Planta 4', () => PB.dev.ve('partida', { modo: modo(), planta: 4 })], ['Planta 9', () => PB.dev.ve('partida', { modo: modo(), planta: 9 })],
      ['Ir al jefe', () => PB.dev.ve('partida', { modo: 'historia', planta: 10 })], ['Llenar CAOS', () => PB.dev.llenaCaos()],
      ['Abrir ascensor', () => PB.dev.abreEscalera()], ['Subir al ascensor ya', () => PB.dev.subeEscalera()], ['Entrar en la tienda', () => PB.dev.entraTienda()], ['Acabar partida', () => PB.dev.acaba()],
      ['+500 fichas', () => { PB.dev.fichas(500); if (PB.pantallas.actual !== 'partida') PB.dev.ve(PB.pantallas.actual); }],
      ['Abrir sin fin', () => { PB.app.sesion.datos.sinfinAbierto = true; PB.app.sesion.guarda(); PB.dev.ve('menu'); }],
      ['+1 día', () => { PB.app.reloj.adelantaDias(1); PB.dev.ve('menu'); }],
      ['Partida nueva', () => { PB.app.sesion.reinicia(); PB.dev.ve('menu'); }],
    ];
    const fila = PB.crea('div', { className: 'fila' });
    for (const [texto, fn] of fijos.concat(PB.dev.botones())) fila.append(PB.crea('button', { type: 'button', textContent: texto, onclick: fn }));
    caja.append(fila, PB.crea('p', { textContent: 'Último toque: ' + Math.round(PB.app.entrada.ultimoToque) + ' ms' }));
  },
}] : [];

;
// Fans of Pinball · PRINCIPAL: la composición. Crea los adaptadores (almacén, reloj, lienzo, pulgares, sonido), la sesión y los casos de
// uso, carga y prepara las imágenes, arranca el bucle de paso fijo y la primera pantalla. Es el único archivo que conoce todas las piezas;
// las pantallas y ventanas las encuentran en PB.app. Prototipo solo para la alfa: fuera de la alfa y del modo desarrollo no arranca y
// enseña un aviso (como Tiny).
'use strict';
PB.abierto = () => Boolean(NUCLEO.alfa || NUCLEO.desarrollo);

PB.compone = () => {
  const reglas = AJUSTES, lienzo = document.getElementById('pb-lienzo');
  const almacen = PB.creaAlmacenLocal(SAVE_KEY, localStorage), reloj = PB.creaReloj();
  const sesion = PB.creaSesion({ reglas, almacen });
  const diario = PB.creaDiario({ reglas, sesion, reloj });
  const clasificacion = PB.creaClasificacionLocal({ sesion, diario });
  const casos = PB.creaCasos({ reglas, sesion, reloj, diario, clasificacion });
  PB.sonido = PB.creaSonido({ sesion, reglas: reglas.sonido, jugo: reglas.jugo });
  const app = { reglas, almacen, reloj, sesion, diario, clasificacion, casos, sonido: PB.sonido };
  app.lienzo = PB.creaLienzo(lienzo, reglas.arte, reglas.mesa);
  app.entrada = PB.creaEntrada(document.getElementById('pb-escenario'), { franja: () => PB.partidaEnMesa.franja(), alTocar: () => PB.partidaEnMesa.alTocar() });
  app.particulas = PB.creaParticulas(reglas.jugo);
  app.bucle = PB.creaBucle({
    reglas: reglas.simulacion, entrada: () => app.entrada.lee(),
    paso: (dt, e) => PB.pantallas.paso(dt, e), pinta: (alfa, dt) => PB.pantallas.pinta(alfa, dt),
    alPausar: () => PB.partidaEnMesa.pausa(),
  });
  PB.app = app;
  return app;
};

// las imágenes cargadas y preparadas: sprites, fondo y pintor
PB.preparaArte = app => PB.cargaImagenes(AJUSTES.arte).then(img => {
  app.sprites = PB.preparaSprites(img, AJUSTES.arte, AJUSTES.mesa);
  app.posturas = PB.creaPosturas(AJUSTES.arte);
  app.fondo = PB.creaFondo(app.sprites, AJUSTES.arte, AJUSTES.mesa);
  app.pintor = PB.creaPintor({ sp: app.sprites, fondo: app.fondo, arte: AJUSTES.arte, jugo: AJUSTES.jugo, mesa: AJUSTES.mesa, lienzo: app.lienzo, particulas: app.particulas,
    posturas: app.posturas });
});

// salir de la app: pausa, palas sueltas (lo hace la entrada) y el audio suspendido; al volver, la partida sigue en pausa
PB.vigilaSalidas = app => {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { PB.partidaEnMesa.pausa(); app.sonido.suspende(); } else app.sonido.reanuda();
  });
  window.addEventListener('pagehide', () => PB.partidaEnMesa.pausa());
  document.addEventListener('pointerdown', () => app.sonido.despierta(), { once: true, capture: true });
  window.addEventListener('resize', () => app.lienzo.tamano());
};

PB.quitaCarga = () => {
  const carga = document.getElementById('pb-carga');
  if (carga) carga.remove();
  NUCLEO.listo();   // la splash de core espera a esto para irse
};

PB.arranca = () => {
  if (!PB.abierto()) {   // la release: el prototipo no se enseña todavía
    PB.capa().append(PB.crea('section', { className: 'pb-menu pb-menu-primera' }, PB.crea('h1', { className: 'pb-logo', textContent: 'FANS OF PINBALL' }),
      PB.crea('p', { className: 'pb-record', textContent: tr('Este prototipo está en obras. Vuelve pronto.') })));
    return PB.quitaCarga();
  }
  const app = PB.compone();
  window.enPartida = () => PB.pantallas.enPartida();   // core pregunta con este nombre si se está jugando (esconde su etiqueta y su aviso)
  PB.vigilaSalidas(app);
  app.lienzo.tamano();
  PB.preparaArte(app).then(() => {
    PB.pantallas.ve('menu');
    PB.quitaCarga();
    const fotograma = ms => { app.bucle.fotograma(ms); requestAnimationFrame(fotograma); };
    requestAnimationFrame(fotograma);
    setInterval(() => { try { musicUpdate(); } catch (e) { console.error(e); } }, 300);   // la música nunca debe parar el juego
  });
};
PB.arranca();
