// Fans Of · paquete games/taxi/paquetes/juego-2.js (construir, ADR 276): 13 archivos; la tabla de líneas va en games/taxi/paquetes/juego-2.js.lineas.json
// Fans Of Taxi · EVENTOS: lo que se arranca desde la calle, sin menús. En algunos cruces hay una salida con su referencia visual: la parada
// de taxi (turno), unos corredores aparcados (sprint) o una patrulla aparcada (huida). Te paras encima y arrancas. Aquí viven el turno de
// taxi (el reloj que crece), el sprint contra rivales por una ruta de cruces y la huida (sobrevivir a la policía un rato), más el dinero,
// las propinas y el combo. Sin DOM ni three: la pantalla lee `EVENTOS.estado()` y los sucesos que devuelve `paso`.
'use strict';
const EVENTOS = (() => {
  const K = TAXI.eventos, PR = TAXI.propinas;
  let salidas = [], activo = null, dinero = 0, combo = 1, comboN = 0, rivales = [], azar = mulberry32(11), ganado = 0;
  function crear(semilla) {
    azar = mulberry32((semilla || 0) + 11); activo = null; rivales = []; combo = 1; comboN = 0; ganado = 0;
    if (CIUDAD.mapa !== 'ciudad') { salidas = []; return; }   // en el circuito de pruebas no hay eventos
    // las salidas del prototipo: en cruces de cada ciudad (el cruce (i, j) más cercano que exista) y una subida al mirador
    const n = (c, i, j) => { const C = CIUDAD.ciudades[c]; for (let r = 0; r < 6; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const q = C.nodo(i + a, j + b); if (q && q.tipo !== 'tunel') return q; } return C.anillo[0]; };
    salidas = [
      { tipo: 'turno', nodo: n(0, 4, 4), nombre: 'PARADA DE TAXI' },
      { tipo: 'turno', nodo: n(0, 1, 2), nombre: 'PARADA DE TAXI' },
      { tipo: 'turno', nodo: n(1, 5, 5), nombre: 'PARADA DE TAXI' },
      { tipo: 'turno', nodo: n(2, 5, 6), nombre: 'PARADA DE TAXI' },
      { tipo: 'sprint', nodo: n(0, 5, 1), meta: n(0, 1, 6), nombre: 'SPRINT: DEL CENTRO A LA MADRIGUERA' },
      { tipo: 'sprint', nodo: n(0, 2, 6), meta: n(0, 6, 2), nombre: 'SPRINT: LA VUELTA AL CENTRO' },
      { tipo: 'sprint', nodo: CIUDAD.monte.subidas[0][0], meta: CIUDAD.miradores[0].nodo, nombre: 'SPRINT: AL MIRADOR' },
      { tipo: 'huida', nodo: n(0, 6, 5), nombre: 'HUIDA: AGUANTA 60 SEGUNDOS' },
    ];
    for (const s of salidas) { s.x = s.nodo.x + (s.tipo === 'turno' ? 0 : 5); s.z = s.nodo.z - 5; s.y = s.nodo.y; }
  }
  const cerca = jugador => salidas.find(s => Math.hypot(s.x - jugador.x, s.z - jugador.z) < K.radio);

  function arrancar(s, jugador) {
    if (activo) return null;
    ganado = 0; combo = 1; comboN = 0;
    if (s.tipo === 'turno') { activo = { tipo: 'turno', reloj: TAXI.turno.inicio, viajes: 0 }; PASAJEROS.llenar(undefined, jugador); }
    else if (s.tipo === 'sprint') {
      const ruta = CIUDAD.camino(s.nodo.id, s.meta.id);
      activo = { tipo: 'sprint', ruta, meta: s.meta, siguiente: 1, cuenta: 3, t: 0 };
      rivales = [];
      for (let i = 0; i < K.sprint.rivales; i++) {
        const r = CONDUCTOR.nuevo(ruta[0], ruta[1], lerp(K.sprint.vel[0], K.sprint.vel[1], azar()), { tipo: 'rival', color: [0xff4b5c, 0x7ee04a, 0x8a6fe0][i], siguiente: 1, llegado: 0, lado: [1.1, 0.55, -0.2][i] });
        r.ruta = ruta; r.ruta_i = 1; r.prox = ruta[2] === undefined ? null : ruta[2]; r.coche.x = s.nodo.x - 4 + i * 4; r.coche.z = s.nodo.z - 10 - (i % 2) * 5; r.coche.y = s.nodo.y; r.coche.ang = jugador.ang;
        rivales.push(r);
      }
    } else if (s.tipo === 'huida') { activo = { tipo: 'huida', t: K.huida.dura }; POLICIA.poner(K.huida.nivel); }
    activo.nombre = s.nombre;
    return activo;
  }
  function suma(cuanto, etiqueta) { const n = Math.round(cuanto * combo); dinero += n; ganado += n; return { tipo: 'dinero', cuanto: n, etiqueta, combo }; }
  function propina(clase) { comboN++; if (comboN % PR.comboSube === 0) combo = Math.min(PR.comboMax, combo + 1); return suma(PR[clase] || 10, clase); }
  function corta() { combo = 1; comboN = 0; }
  function termina(como) { const r = { tipo: 'fin', evento: activo, como, ganado }; if (como === 'parado' || como === 'harto') { dinero -= ganado; r.perdido = ganado; } activo = null; rivales = []; PASAJEROS.vaciar(); return r; }

  // sucesos: dinero, fin, cuenta, meta…
  function paso(dt, mundo, jugador, otrosCoches) {
    const sucesos = [];
    if (!activo) return sucesos;
    if (activo.tipo === 'turno') {
      activo.reloj -= dt;
      for (const s of PASAJEROS.paso(dt, jugador, true)) {
        if (s.tipo === 'baja') { activo.reloj = Math.min(TAXI.turno.max, activo.reloj + s.segundos); activo.viajes++; sucesos.push(suma(s.dinero, s.etiqueta)); }
        sucesos.push(s);
      }
      if (activo.reloj <= 0) sucesos.push(termina('tiempo'));
    } else if (activo.tipo === 'sprint') {
      if (activo.cuenta > 0) { activo.cuenta -= dt; if (activo.cuenta <= 0) sucesos.push({ tipo: 'ya' }); for (const r of rivales) { r.coche.v = 0; } return sucesos; }
      activo.t += dt;
      const todos = rivales.map(r => r.coche).concat(otrosCoches, [jugador]);
      let puesto = 1;
      for (const r of rivales) {
        if (r.llegado) continue;
        // goma elástica: el que va detrás corre un poco más
        const miD = Math.hypot(r.coche.x - activo.meta.x, r.coche.z - activo.meta.z), tuD = Math.hypot(jugador.x - activo.meta.x, jugador.z - activo.meta.z);
        const extra = miD > tuD + 30 ? K.sprint.goma : miD < tuD - 30 ? -K.sprint.goma * 0.6 : 0;
        CONDUCTOR.paso(r, dt, mundo, todos, azar, { vmax: r.vel + extra, acel: 13 });
        COCHE.chocan(jugador, r.coche);
        if (miD < 10) { r.llegado = ++activo.llegados || (activo.llegados = 1); }
        else if (miD < tuD) puesto++;
      }
      activo.puesto = Math.min(puesto, (activo.llegados || 0) + 1 + rivales.filter(r => !r.llegado && Math.hypot(r.coche.x - activo.meta.x, r.coche.z - activo.meta.z) < Math.hypot(jugador.x - activo.meta.x, jugador.z - activo.meta.z)).length);
      // el siguiente cruce de la ruta (para pintar el camino)
      const prox = CIUDAD.nodos[activo.ruta[activo.siguiente]];
      if (prox && Math.hypot(prox.x - jugador.x, prox.z - jugador.z) < 9 && activo.siguiente < activo.ruta.length - 1) activo.siguiente++;
      if (Math.hypot(activo.meta.x - jugador.x, activo.meta.z - jugador.z) < 9) {
        const p = (activo.llegados || 0) + 1; activo.puestoFinal = p;
        sucesos.push(suma(K.sprint.premio[p - 1] || 0, 'PUESTO ' + p)); sucesos.push(termina('meta'));
      }
    } else if (activo.tipo === 'huida') {
      activo.t -= dt;
      if (POLICIA.nivel === 0) { sucesos.push(suma(K.huida.premio, 'HUIDA')); sucesos.push(termina('escapado')); }
      else if (activo.t <= 0) { POLICIA.poner(0); sucesos.push(suma(K.huida.premio, 'HUIDA')); sucesos.push(termina('aguantado')); }
    }
    return sucesos;
  }
  const estado = () => ({ activo, dinero, combo, comboN, ganado });
  return { crear, cerca, arrancar, paso, propina, corta, termina, estado, set dinero(v) { dinero = v; }, get dinero() { return dinero; }, get salidas() { return salidas; }, get rivales() { return rivales; }, get activo() { return activo; } };
})();

;
// Fans Of Taxi · CONTROLES: teclado (flechas o WASD: arriba acelera; espacio o abajo frena y derrapa; mayúsculas nitro; intro acción) y
// los botones en pantalla del móvil (izquierda: girar; derecha: gas, freno y nitro). Se lee cada paso con CONTROLES.leer().
'use strict';
const CONTROLES = (() => {
  const T = TAXI.teclas, teclas = new Set(), botones = { izq: false, der: false, gas: false, freno: false, nitro: false };
  let accion = false, tactil = false;
  const tecla = lista => lista.some(k => teclas.has(k));
  window.addEventListener('keydown', e => {
    if (e.repeat || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) return;   // escribiendo en una caja de texto (un reporte) el juego no escucha
    teclas.add(e.code);
    if (T.accion.includes(e.code)) accion = true;
    if ([...T.izq, ...T.der, ...T.gas, ...T.freno, 'Space'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', e => teclas.delete(e.code));
  window.addEventListener('blur', () => { teclas.clear(); for (const k in botones) botones[k] = false; });
  // los botones del móvil: varios dedos a la vez, se mantienen pulsados
  function boton(el, nombre) {
    const on = e => { e.preventDefault(); botones[nombre] = true; tactil = true; el.classList.add('on'); };
    const off = e => { e.preventDefault(); botones[nombre] = false; el.classList.remove('on'); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
    el.addEventListener('contextmenu', e => e.preventDefault());
  }
  function montar() {
    for (const [id, n] of [['b-izq', 'izq'], ['b-der', 'der'], ['b-gas', 'gas'], ['b-freno', 'freno'], ['b-nitro', 'nitro']]) { const el = document.getElementById(id); if (el) boton(el, n); }
  }
  function leer() {
    const giro = (tecla(T.izq) || botones.izq ? 1 : 0) - (tecla(T.der) || botones.der ? 1 : 0);   // en el mundo, girar a la derecha de la pantalla es bajar el ángulo
    const freno = tecla(T.freno) || botones.freno ? 1 : 0;
    const gas = tecla(T.gas) || botones.gas ? 1 : 0;
    const r = { giro, gas, freno, nitro: tecla(T.nitro) || botones.nitro, accion };
    accion = false; return r;
  }
  const pulsaAccion = () => { accion = true; };
  return { montar, leer, pulsaAccion, get tactil() { return tactil; } };
})();

;
// Fans Of Taxi · FONDO: el cielo de noche (degradado, estrellas y luna en una esfera que sigue a la cámara), el mar más allá del mundo y
// la niebla del horizonte. El terreno, las montañas y las ciudades de verdad los monta TROZOS.
'use strict';

const FONDO = (() => {
  const HORIZONTE = 0x3a1f5c;   // el color de la niebla y de la parte baja del cielo: así lo lejano se funde
  let cielo = null;

  function texturaCielo(T) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d'), az = mulberry32(11);
    const d = g.createLinearGradient(0, 0, 0, 512);
    d.addColorStop(0, '#07040f'); d.addColorStop(0.3, '#160b2e'); d.addColorStop(0.44, '#4a2170');
    d.addColorStop(0.49, '#ff6f9f'); d.addColorStop(0.5, '#3a1f5c'); d.addColorStop(1, '#3a1f5c');
    g.fillStyle = d; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 260; i++) {   // estrellas, más en lo alto
      const y = Math.pow(az(), 1.6) * 220, x = az() * 1024, r = az() < 0.1 ? 1.6 : 0.8;
      g.globalAlpha = 0.4 + az() * 0.6; g.fillStyle = '#fff6ea'; g.fillRect(x, y, r, r);
    }
    g.globalAlpha = 1;
    // la luna, con su contorno grueso como todo en la serie
    g.fillStyle = '#fff1c4'; g.strokeStyle = '#20102c'; g.lineWidth = 4;
    g.beginPath(); g.arc(300, 110, 26, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#e9d7a4'; g.beginPath(); g.arc(292, 104, 6, 0, Math.PI * 2); g.arc(309, 120, 4, 0, Math.PI * 2); g.fill();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  function montar(T, escena, toon, contorno) {
    const M = CIUDAD, cx = M.ancho / 2, cz = M.largo / 2;
    escena.background = new T.Color(HORIZONTE); escena.fog = new T.Fog(HORIZONTE, 500, 1700);   // lejos se ve el mundo entero (lo lejano de TROZOS); la niebla solo funde el horizonte
    // cielo: una esfera por dentro que sigue a la cámara
    cielo = new T.Mesh(new T.SphereGeometry(900, 24, 12), new T.MeshBasicMaterial({ map: texturaCielo(T), side: T.BackSide, fog: false, depthWrite: false }));
    cielo.renderOrder = -1; escena.add(cielo);
    // el mar, más allá del mundo (dentro, el suelo lejano ya lo pinta)
    const mar = new T.Mesh(new T.PlaneGeometry(9000, 9000), new T.MeshLambertMaterial({ color: 0x1d3a6e }));
    mar.rotation.x = -Math.PI / 2; mar.position.set(cx, M.nivelMar - 2.5, cz); escena.add(mar);
  }
  // el cielo va con la cámara: nunca se llega al borde
  function sigue(camara) { if (cielo) cielo.position.copy(camara.position); }
  return { montar, sigue };
})();

;
// Fans Of Taxi · ESCENA: lo que se ve, con three.js (la copia recortada del boceto 3D de Rumble) y el mismo estilo de dibujo animado: tres
// tonos de luz, contorno oscuro. El mundo lo montan TROZOS (suelo lejano y trozos con detalle) y FONDO (cielo y mar); aquí van los
// coches (cada uno UNA malla con el color en los vértices más su contorno), los pasajeros, las salidas de los eventos, el camino de puntos
// y la cámara, que va detrás del coche, sigue las cuestas y abre el campo de visión con la velocidad. La lógica no toca nada de aquí.
'use strict';
const ESCENA = (() => {
  const CONTORNO = 0x20102c;
  let T, render, escena, camara, jugadorMalla, puntos, destinoMalla, anillos = [], coches = new Map(), caidas = [], pasajeroMallas = new Map(), cache = {}, lienzo;
  const _m = () => new T.Matrix4(), _v = () => new T.Vector3();

  function gradiente() {
    if (!cache.grad) { cache.grad = new T.DataTexture(new Uint8Array([105, 182, 255]), 3, 1, T.RedFormat); cache.grad.minFilter = cache.grad.magFilter = T.NearestFilter; cache.grad.needsUpdate = true; }
    return cache.grad;
  }
  const toon = extra => new T.MeshToonMaterial({ gradientMap: gradiente(), ...extra });
  function contorno(grosor = 0.08) {
    const m = new T.MeshBasicMaterial({ color: CONTORNO, side: T.BackSide });
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n\ttransformed += normal * ${grosor.toFixed(3)};`); };
    m.customProgramCacheKey = () => 'contorno-' + grosor; return m;
  }
  // unir cajas con color en una sola geometría: [{ geo, color, p:[x,y,z], r:[rx,ry,rz] }]
  function unir(piezas) {
    const pos = [], nor = [], col = [];
    for (const pz of piezas) {
      const g = pz.geo.index ? pz.geo.toNonIndexed() : pz.geo; const m = _m();
      if (pz.r) m.makeRotationFromEuler(new T.Euler(...pz.r)); if (pz.p) m.setPosition(...pz.p);
      g.applyMatrix4(m);
      const c = new T.Color(pz.color), p = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(c.r, c.g, c.b); }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3));
    geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3));
    geo.setAttribute('color', new T.BufferAttribute(new Float32Array(col), 3));
    return geo;
  }
  function mallaConBorde(geo, grosor) {
    const g = new T.Group();
    g.add(new T.Mesh(geo, toon({ vertexColors: true }))); g.add(new T.Mesh(geo, contorno(grosor)));
    return g;
  }
  const caja = (color, p, [w, h, d], r) => ({ geo: new T.BoxGeometry(w, h, d), color, p, r });
  const cil = (color, p, radio, alto, r, lados = 10) => ({ geo: new T.CylinderGeometry(radio, radio, alto, lados), color, p, r });
  // una caja sin algunas caras (túneles abiertos por donde entra la carretera): `caras` dice cuáles quedan, en el orden px nx py ny pz nz
  function cajaAbierta(color, p, [w, h, d], r, caras) {
    const g = new T.BoxGeometry(w, h, d).toNonIndexed(), P = g.attributes.position.array, N = g.attributes.normal.array, pos = [], nor = [];
    for (let f = 0; f < 6; f++) if (caras[f]) for (let i = f * 18; i < f * 18 + 18; i++) { pos.push(P[i]); nor.push(N[i]); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3));
    return { geo, color, p, r };
  }

  // un prisma de GARAJE (perfil lateral estirado a lo ancho) como pieza para `unir`
  function prisma(color, puntos, ancho) {
    const d = GARAJE.prisma(puntos, ancho), geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(d.pos), 3)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(d.nor), 3));
    return { geo, color };
  }
  // las piezas que describe GARAJE (datos) pasadas a geometría
  const FORMAS = { caja: p => caja(p.color, p.p, p.t, p.r), cil: p => cil(p.color, p.p, p.radio, p.alto, [0, 0, Math.PI / 2], p.lados), prisma: p => prisma(p.color, p.puntos, p.ancho) };

  // --- los coches: taxi, deportivo, tráfico, policía, rival. Geometría por tipo y color (se reutiliza)
  function geoCoche(tipo, color) {
    const k = tipo + color; if (cache[k]) return cache[k];
    if (tipo === 'deportivo') return (cache[k] = unir(GARAJE.piezasDeportivo(color).map(p => FORMAS[p.forma](p))));
    const piezas = [
      caja(color, [0, 0.55, 0], [2, 0.7, 4.3]),
      caja(tipo === 'policia' ? 0xfff6ea : color, [0, 1.15, -0.3], [1.7, 0.6, 2.1]),
      caja(0x9be7ff, [0, 1.15, 0.78], [1.5, 0.45, 0.1]),   // parabrisas
      caja(0xfff1a8, [-0.7, 0.55, 2.16], [0.4, 0.25, 0.05]), caja(0xfff1a8, [0.7, 0.55, 2.16], [0.4, 0.25, 0.05]),   // faros
      caja(0xff4b5c, [-0.7, 0.55, -2.16], [0.4, 0.2, 0.05]), caja(0xff4b5c, [0.7, 0.55, -2.16], [0.4, 0.2, 0.05]),
    ];
    for (const [x, z] of [[-1, 1.4], [1, 1.4], [-1, -1.4], [1, -1.4]]) piezas.push(cil(0x2a2438, [x, 0.38, z], 0.38, 0.4, [0, 0, Math.PI / 2], 12), cil(0xcdb9ea, [x * 1.05, 0.38, z], 0.2, 0.36, [0, 0, Math.PI / 2], 8));
    if (tipo === 'taxi') piezas.push(caja(0xffcb3d, [0, 1.6, -0.3], [0.9, 0.3, 0.4]), caja(0xffcb3d, [-0.45, 1.3, 0.45], [0.18, 0.7, 0.1], [0.4, 0, 0]), caja(0xffcb3d, [0.45, 1.3, 0.45], [0.18, 0.7, 0.1], [0.4, 0, 0]));   // letrero y orejas de conejo
    if (tipo === 'policia') piezas.push(caja(0x2e8bff, [-0.3, 1.55, -0.3], [0.35, 0.2, 0.3]), caja(0xff4b5c, [0.3, 1.55, -0.3], [0.35, 0.2, 0.3]), caja(0x1d3f8a, [0, 0.56, 0], [2.04, 0.3, 4.34]));
    if (tipo === 'rival') piezas.push(caja(0x20102c, [0, 1.05, -2.0], [1.9, 0.08, 0.5]), caja(0x20102c, [-0.8, 0.95, -2.0], [0.1, 0.25, 0.3]), caja(0x20102c, [0.8, 0.95, -2.0], [0.1, 0.25, 0.3]));   // alerón
    return (cache[k] = unir(piezas));
  }
  function mallaCoche(tipo, color) { const g = mallaConBorde(geoCoche(tipo, color), 0.07); g.rotation.order = 'YXZ'; escena.add(g); return g; }
  // el coche del jugador: cambia la malla (el aspecto) por la del coche del garaje que se pida
  function ponCoche(id) { const c = GARAJE.de(id); if (jugadorMalla) escena.remove(jugadorMalla); jugadorMalla = mallaCoche(c.id, c.color); }
  // --- un pasajero: cuerpo de color de su personaje, cabeza, y su anillo en el suelo
  function geoPasajero(color) {
    const k = 'p' + color; if (cache[k]) return cache[k];
    return (cache[k] = unir([cil(color, [0, 0.8, 0], 0.42, 1.2, null, 10), { geo: new T.SphereGeometry(0.42, 10, 8), color: 0xffe0c0, p: [0, 1.75, 0] }, caja(0x20102c, [0.15, 1.8, 0.36], [0.1, 0.1, 0.1]), caja(0x20102c, [-0.15, 1.8, 0.36], [0.1, 0.1, 0.1])]));
  }
  function anillo(color, radio = 2.4) { const m = new T.Mesh(new T.RingGeometry(radio * 0.7, radio, 28), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.06; escena.add(m); return m; }

  // --- las salidas de los eventos (letrero y coches aparcados), el camino de puntos y el destino
  function montaEventos() {
    // las salidas de los eventos: letrero y, si hace falta, coches aparcados
    for (const s of EVENTOS.salidas) {
      const col = s.tipo === 'turno' ? 0xffcb3d : s.tipo === 'sprint' ? 0x7ee04a : 0x2e8bff;
      anillo(col, 5).position.set(s.x, s.y + 0.06, s.z);
      const poste = mallaConBorde(unir([caja(0xcdb9ea, [0, 1.6, 0], [0.2, 3.2, 0.2]), caja(col, [0, 3.4, 0], [1.8, 1, 0.2])]), 0.05); poste.position.set(s.x + (s.tipo === 'turno' ? 4 : -4), s.y, s.z); escena.add(poste);
      if (s.tipo === 'sprint') for (let i = 0; i < 3; i++) { const m = mallaCoche('rival', [0xff4b5c, 0x7ee04a, 0x8a6fe0][i]); const x = s.nodo.x - 4 + i * 4, z = s.nodo.z - 12 - (i % 2) * 5; m.position.set(x, CIUDAD.altura(x, z, s.y), z); m.rotation.y = 0.2; m.userData.fijo = true; }
      if (s.tipo === 'huida') { const m = mallaCoche('policia', 0xb8b4c4); const x = s.nodo.x - 5, z = s.nodo.z - 8; m.position.set(x, CIUDAD.altura(x, z, s.y), z); m.rotation.y = -0.6; }
    }
    // los puntos del camino y el destino
    const pg = new T.CylinderGeometry(0.6, 0.6, 0.15, 10);
    puntos = new T.InstancedMesh(pg, new T.MeshBasicMaterial({ color: 0xffcb3d }), 80); puntos.count = 0; escena.add(puntos);
    destinoMalla = new T.Group(); destinoMalla.add(new T.Mesh(new T.CylinderGeometry(0.9, 0.9, 40, 10, 1, true), new T.MeshBasicMaterial({ color: 0xffcb3d, transparent: true, opacity: 0.35, side: T.DoubleSide }))); destinoMalla.children[0].position.y = 20; destinoMalla.add(anillo(0xffcb3d, 5)); destinoMalla.visible = false; escena.add(destinoMalla);
  }

  function iniciar(canvas) {
    T = window.THREE; lienzo = canvas;
    render = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    resMax = Math.min(devicePixelRatio || 1, 1.5); res = resMax; render.setPixelRatio(res);
    escena = new T.Scene(); FONDO.montar(T, escena, toon, CONTORNO);   // cielo, mar, montañas y la niebla del horizonte
    camara = new T.PerspectiveCamera(TAXI.camara.fov[0], 1, 0.5, 2600);
    escena.add(new T.HemisphereLight(0xcdb9ea, 0x4a3a6a, 2.2));
    const sol = new T.DirectionalLight(0xfff1e0, 1.6); sol.position.set(60, 120, 40); escena.add(sol);
    TROZOS.iniciar(T, escena, { toon, unir, mallaConBorde, caja, cajaAbierta, cil, CONTORNO });
    montaEventos();
    ponCoche(SAVE.coche);
    tamaño(); window.addEventListener('resize', tamaño);
  }
  // --- la cámara dentro de un túnel: alrededor solo hay roca, así que no puede salirse del tubo (ni a los lados ni por arriba)
  const TECHO_CAMARA = CINTAS.estilo.medidas.techoTunel - 2.5;
  // el túnel (o la trinchera de su boca) por el que va el coche, o null
  function tuboDe(j) {
    const c = CIUDAD.carreteraEn(j.x, j.z, j.y, false);
    return c && (c.e.tipo === 'tunel' || c.e.tipo === 'rampa') && c.d <= c.e.ancho / 2 + 1 ? c.e : null;
  }
  // ¿puede ir la cámara en (x, z)? fuera de los edificios y, si el coche va por un túnel, entre sus paredes
  function cabeCamara(x, z, j, tubo) {
    if (!CIUDAD.libre(x, z, j.y + 2)) return false;
    if (!tubo) return true;
    const c = CIUDAD.carreteraEn(x, z, j.y, false);
    return !!c && (c.e.tipo === 'tunel' || c.e.tipo === 'rampa') && c.d < c.e.ancho / 2 - 1;
  }
  function tamaño() { const w = innerWidth, h = innerHeight; render.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix(); }
  // coloca una malla de coche en su estado
  function pon(m, c, dt) {
    if (c.rot) { m.position.set(c.x, c.y, c.z); m.quaternion.set(c.rot.x, c.rot.y, c.rot.z, c.rot.w); return; }   // coche con física de verdad: su giro, tal cual
    m.position.set(c.x, c.y, c.z); m.rotation.y = c.ang + (c.derrapando ? clamp(c.vl * 0.04, -0.5, 0.5) : 0);
    m.rotation.z = lerp(m.rotation.z, -c.giro * 0.08 - c.vl * 0.012, Math.min(1, 10 * dt));
    m.rotation.x = lerp(m.rotation.x, c.aire ? clamp(-c.vy * 0.03, -0.4, 0.4) : -Math.atan(c.pendiente || 0), Math.min(1, 8 * dt));   // morro arriba en las cuestas
  }
  function sincroniza(estado, dt) {
    const j = estado.jugador; pon(jugadorMalla, j, dt);
    // los coches que hay ahora (tráfico, policía, rivales): una malla por conductor, se crean y se quitan según aparecen
    const vivos = new Set();
    for (const c of estado.conductores) {
      vivos.add(c);
      let m = coches.get(c); if (!m) { m = mallaCoche(c.tipo === 'policia' ? 'policia' : c.tipo === 'rival' ? 'rival' : 'trafico', c.tipo === 'policia' ? 0xb8b4c4 : c.color); coches.set(c, m); }
      pon(m, c.coche, dt); if (c.tipo === 'policia' && c.persigue) { m.children[0].material.emissive = m.children[0].material.emissive || new T.Color(0); }
    }
    for (const [c, m] of coches) if (!vivos.has(c)) { escena.remove(m); coches.delete(c); }
    // las patrullas caídas: giradas y hundiéndose
    for (const ca of estado.caidas) { let m = ca.malla; if (!m) { m = ca.malla = mallaCoche('policia', 0x6a5a86); } m.position.set(ca.x, -Math.max(0, 2.5 - ca.t) * 0.8, ca.z); m.rotation.set(0, ca.ang, Math.PI * (1 - ca.t / 2.5) * 0.5); if (ca.t < 0.05) escena.remove(m); }
    // los pasajeros: cuerpo y anillo
    const esp = new Set();
    for (const p of estado.pasajeros) {
      esp.add(p); let m = pasajeroMallas.get(p);
      if (!m) { m = mallaConBorde(geoPasajero(p.tipo.color), 0.05); m.position.set(p.x, p.y, p.z); m.rotation.y = p.mira; escena.add(m); m.userData.anillo = anillo(p.tramo.color); m.userData.anillo.position.set(p.x, p.y + 0.06, p.z); pasajeroMallas.set(p, m); }
      m.position.y = p.y + (p.subiendo > 0 ? Math.sin(p.subiendo * 12) * 0.15 : Math.abs(Math.sin(p.t * 3)) * 0.12);
    }
    for (const [p, m] of pasajeroMallas) if (!esp.has(p)) { escena.remove(m); escena.remove(m.userData.anillo); pasajeroMallas.delete(p); }
    // el camino de puntos y el destino
    const cam = estado.camino || [];
    const mm = _m(), q = new T.Quaternion(), s = _v().set(1, 1, 1), p = _v(); let n = 0;
    for (let i = 0; i < cam.length - 1 && n < puntos.count + 80; i++) {
      const a = cam[i], b = cam[i + 1], d = Math.hypot(b.x - a.x, b.z - a.z), pasos = Math.max(1, Math.floor(d / 8));
      for (let k = 0; k < pasos && n < 80; k++) { const t = k / pasos; const x = lerp(a.x, b.x, t), z = lerp(a.z, b.z, t); p.set(x, CIUDAD.altura(x, z, lerp(a.y, b.y, t)) + 0.12, z); mm.compose(p, q, s); puntos.setMatrixAt(n++, mm); }
    }
    puntos.count = n; puntos.instanceMatrix.needsUpdate = true;
    if (estado.destino) { destinoMalla.visible = true; destinoMalla.position.set(estado.destino.x, estado.destino.y || CIUDAD.altura(estado.destino.x, estado.destino.z), estado.destino.z); destinoMalla.children[1].material.color.set(estado.destino.color || 0xffcb3d); } else destinoMalla.visible = false;
    // la cámara: detrás y arriba, mirando por delante; abre con la velocidad
    const K = TAXI.camara, f = COCHE.adelante(j), vel = clamp(Math.abs(j.v) / TAXI.coche.vmax, 0, 1);
    const tubo = tuboDe(j);
    let atras = K.atras + vel * 3;
    while (atras > 3 && !cabeCamara(j.x - f.x * atras, j.z - f.z * atras, j, tubo)) atras -= 1;   // que no se meta en un edificio ni en la roca
    const cx = j.x - f.x * atras, cz = j.z - f.z * atras;
    const objetivo = _v().set(cx, j.y + K.alto + (K.atras - atras) * 0.5, cz);
    if (tubo) objetivo.y = Math.min(objetivo.y, j.y + TECHO_CAMARA);
    const yAntes = camara.position.y;
    camara.position.lerp(objetivo, Math.min(1, (K.suave + Math.abs(j.v) * 0.25) * dt));   // a más velocidad, menos retraso: el coche no se aleja
    camara.position.y = lerp(yAntes, objetivo.y, Math.min(1, K.suaveAlto * dt));   // la altura, más suave: los botes de la suspensión no mueven la vista
    if (tubo && !cabeCamara(camara.position.x, camara.position.z, j, tubo)) camara.position.copy(objetivo);   // el retraso no la saca del túnel
    if (tubo) camara.position.y = Math.min(camara.position.y, j.y + TECHO_CAMARA);
    const suelo = CIUDAD.altura(camara.position.x, camara.position.z, j.y) + 1.6; if (camara.position.y < suelo) camara.position.y = suelo;   // ni bajo el suelo (cuestas)
    camara.lookAt(j.x + f.x * K.mira, 1 + j.y, j.z + f.z * K.mira);
    camara.fov = lerp(camara.fov, lerp(K.fov[0], K.fov[1], vel) + (j.usandoNitro ? 6 : 0), Math.min(1, 4 * dt)); camara.updateProjectionMatrix();
    if (estado.temblor > 0) { camara.position.x += (Math.random() - 0.5) * estado.temblor; camara.position.y += (Math.random() - 0.5) * estado.temblor; }
    ajustaResolucion(dt); TROZOS.actualizar(j.x, j.z); FONDO.sigue(camara); render.render(escena, camara);
  }
  // una captura pequeña (jpeg) para los reportes de prueba: se vuelve a dibujar y se copia reducida (el lienzo WebGL no conserva el fotograma)
  function captura() {
    if (!render) return null; render.render(escena, camara);
    const c = document.createElement('canvas'), w = 720, h = Math.round(720 * render.domElement.height / render.domElement.width); c.width = w; c.height = h;
    c.getContext('2d').drawImage(render.domElement, 0, 0, w, h); return c.toDataURL('image/jpeg', 0.6);
  }
  const info = () => (render ? { calls: render.info.render.calls, tris: render.info.render.triangles, res } : { calls: 0, tris: 0, res: 1 });
  // resolución adaptativa: si no llega a 45 fps baja la resolución un escalón (hasta la mitad); si sobra, la sube. Cada 3 s
  let res = 1, resMax = 1, fpsAcum = 0, fpsN = 0, resT = 0;
  function ajustaResolucion(dt) {
    fpsAcum += dt; fpsN++; resT += dt; if (resT < 3) return;
    const fps = fpsN / fpsAcum; fpsAcum = fpsN = resT = 0;
    const antes = res;
    if (fps < 45 && res > 0.5) res = Math.max(0.5, res - 0.25); else if (fps > 57 && res < resMax) res = Math.min(resMax, res + 0.25);
    if (res !== antes) render.setPixelRatio(res);
  }
  return { iniciar, sincroniza, info, captura, ponCoche };
})();

;
// Fans Of Taxi · ADAPTADOR de las cintas a three.js: convierte las listas de triángulos de CINTAS (datos puros) en mallas.
//
// Es la única pieza que sabe de three.js en el camino de las carreteras: el dominio (js/cintas/) no conoce la pantalla, y esta capa no
// sabe cómo se calcula una curva. Así se puede cambiar el dibujo (otro motor, exportar a .glb) sin tocar la geometría.
'use strict';
const CINTAS_MALLA = (() => {
  // cada capa con su material: la calzada gana al suelo pintado (que queda unos centímetros debajo) sin parpadeos;
  // el túnel brilla un poco por dentro porque no le llega la luz del sol
  const MATERIALES = {
    calzada: { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 },
    muros: {},
    tunel: { emissive: 0x2a2440 },
  };

  // los colores del dominio están en sRGB (como en un editor de imágenes); three.js trabaja en lineal y los convierte al pintar
  const lineal = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

  function malla(T, lista, opciones) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(lista.posiciones), 3));
    geo.setAttribute('color', new T.BufferAttribute(Float32Array.from(lista.colores, lineal), 3));
    geo.computeVertexNormals();
    const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, ...opciones });
    return new T.Mesh(geo, material);
  }

  // las mallas de las carreteras de un trozo (solo las capas que tienen algo)
  function deTrozo(T, trozo) {
    const listas = CINTAS.trozo.construir(trozo), mallas = [];
    for (const capa of Object.keys(MATERIALES)) {
      if (listas[capa].vacia) continue;
      const m = malla(T, listas[capa], MATERIALES[capa]);
      if (capa === 'tunel') m.userData.tubo = 1;   // estado() cuenta los trozos con túnel
      mallas.push(m);
    }
    return mallas;
  }

  return { deTrozo };
})();

;
// Fans Of Taxi · MENÚ DE ESTACIONES (solo en el circuito de pruebas): un botón «Estaciones» abre una botonera para ir a cada una;
// «Reaparecer» (o la tecla R) devuelve el coche a la última estación por la que has pasado.
//
// Es un adaptador de pantalla: no sabe mover el coche, solo llama a `ir(estacion)`. Quién es la última estación lo decide principal.js.
'use strict';
const ESTACIONES_MENU = (() => {
  let panel = null;

  function boton(texto, alPulsar, clase = '') {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'est-boton ' + clase; b.textContent = texto;
    b.addEventListener('click', e => { e.stopPropagation(); alPulsar(); });
    return b;
  }

  function abreOCierra() { panel.classList.toggle('abierto'); }

  // estaciones: [{ numero, nombre }]; ir(estacion); reaparecer()
  function montar({ estaciones, ir, reaparecer }) {
    const caja = document.createElement('div');
    caja.id = 'estaciones';
    panel = document.createElement('div');
    panel.className = 'est-panel';
    for (const e of estaciones) panel.appendChild(boton(e.numero + ' · ' + tr(e.nombre), () => { ir(e); panel.classList.remove('abierto'); }));
    caja.append(boton(tr('Estaciones'), abreOCierra, 'fuerte'), boton(tr('Reaparecer') + ' (R)', reaparecer), panel);
    document.getElementById('capa').appendChild(caja);
    window.addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat) reaparecer(); });
  }

  return { montar };
})();

;
// Fans Of Taxi · ADAPTADOR del panel DEV (core/js/sistema/desarrollo.js, solo en modo desarrollo): elegir el mapa (la ciudad o el
// circuito de pruebas) y la física del coche (Rapier o la arcade de antes). Cambia la dirección (?mapa=, ?fisica=) y recarga: index.html
// lee esa dirección para decidir si baja Rapier, y FUENTES.elegida() para el mapa.
'use strict';
const UTILIDADES_JUEGO = (() => {
  const params = () => new URLSearchParams(location.search);
  const mapaActual = () => (params().get('mapa') === 'pruebas' ? 'pruebas' : 'ciudad');
  const fisicaActual = () => (typeof RAPIER !== 'undefined' ? 'rapier' : 'arcade');

  // recarga con ese valor en la dirección (o sin él, si es el de por defecto)
  function recarga(nombre, valor, porDefecto) {
    const p = params();
    if (valor === porDefecto) p.delete(nombre); else p.set(nombre, valor);
    const q = p.toString();
    location.href = location.pathname + (q ? '?' + q : '') + location.hash;
  }
  // una fila de botones; el elegido va marcado
  function fila(caja, titulo, opciones, actual, elegir) {
    const div = document.createElement('div'); div.className = 'fila';
    div.append(Object.assign(document.createElement('span'), { textContent: titulo + ':', style: 'align-self:center;color:#9fd4e6;min-width:56px' }));
    for (const [valor, texto] of opciones) {
      const b = Object.assign(document.createElement('button'), { textContent: (valor === actual ? '● ' : '') + texto, onclick: () => elegir(valor) });
      if (valor === actual) b.style.background = '#ffcb3d';
      div.append(b);
    }
    caja.append(div);
  }

  return [{ titulo: 'Taxi: mapa y física', pinta(caja) {
    const mapa = mapaActual();
    fila(caja, 'Mapa', [['ciudad', 'CIUDAD'], ['pruebas', 'CIRCUITO DE PRUEBAS']], mapa, v => recarga('mapa', v, 'ciudad'));
    // por defecto: Rapier en el circuito y arcade en la ciudad (index.html); se apunta en la dirección solo si no es el de por defecto
    fila(caja, 'Física', [['rapier', 'RAPIER (DE VERDAD)'], ['arcade', 'ARCADE (LA DE ANTES)']], fisicaActual(), v => recarga('fisica', v, mapa === 'pruebas' ? 'rapier' : 'arcade'));
    caja.append(Object.assign(document.createElement('p'), { textContent: 'Cambiar recarga la página. Por defecto: Rapier en el circuito, arcade en la ciudad.' }));
  } }];
})();
// el botón DEV de core (de serie abajo a la izquierda) caería sobre las flechas de girar: en Taxi su sitio de serie es la columna izquierda, encima
// del «!» de reportar. En la alfa y en local lo coloca FLOTANTES (ADR 217) y se puede arrastrar; fuera, la regla de taxi.css
FLOTANTES.deSerie('dev', { borde: 'izq', a: 0.5, d: -48 });

;
// Fans Of Taxi · ADAPTADOR de la física a Rapier: el mundo físico. Convierte lo sólido de cada trozo (js/fisica/formas.js, datos
// puros) en colisionadores fijos de Rapier, carga los trozos cercanos al coche y descarga los lejanos, y avanza la simulación.
//
// Es la única pieza (con coche-rapier.js) que conoce Rapier: si mañana se cambia de motor, solo cambian estas dos.
'use strict';
const FISICA_RAPIER = (() => {
  const F = TAXI.fisica, TR = TAXI.mundo.trozo;
  let R = null, mundo = null;
  const cargados = new Map();   // índice del trozo -> sus colisionadores

  const disponible = () => typeof RAPIER !== 'undefined' && !!RAPIER.World;

  function crear() {
    R = RAPIER;
    mundo = new R.World({ x: 0, y: -TAXI.coche.gravedad, z: 0 });
    mundo.timestep = TAXI.paso;
    bordes();
    return { R, mundo };
  }
  // cuatro muros en el borde del mundo (más allá, el mar): nadie se sale del mapa
  function bordes() {
    const A = CIUDAD.ancho, L = CIUDAD.largo, fijo = mundo.createRigidBody(R.RigidBodyDesc.fixed());
    for (const [x, z, mx, mz] of [[-1, L / 2, 1, L], [A + 1, L / 2, 1, L], [A / 2, -1, A, 1], [A / 2, L + 1, A, 1]]) mundo.createCollider(R.ColliderDesc.cuboid(mx, 400, mz).setTranslation(x, 0, z), fijo);
  }

  // un giro alrededor del eje vertical (ang) y una inclinación a lo largo (incl), como cuaternión
  function giro(ang, incl) {
    const cy = Math.cos(ang / 2), sy = Math.sin(ang / 2), cx = Math.cos(-incl / 2), sx = Math.sin(-incl / 2);
    return { x: cy * sx, y: sy * cx, z: -sy * sx, w: cy * cx };   // primero el giro y luego la inclinación (orden YXZ)
  }

  function montaTrozo(t) {
    const formas = FORMAS.deTrozo(t), cuerpo = mundo.createRigidBody(R.RigidBodyDesc.fixed());
    for (const p of formas.mallas) {
      const vertices = Float32Array.from(p), indices = new Uint32Array(vertices.length / 3);
      for (let i = 0; i < indices.length; i++) indices[i] = i;
      mundo.createCollider(R.ColliderDesc.trimesh(vertices, indices).setFriction(1), cuerpo);
    }
    for (const c of formas.cajas) mundo.createCollider(R.ColliderDesc.cuboid(c.mx, c.my, c.mz).setTranslation(c.x, c.y, c.z).setRotation(giro(c.ang, c.incl)).setFriction(0.3), cuerpo);
    for (const c of formas.cilindros) mundo.createCollider(R.ColliderDesc.cylinder(c.medio, c.radio).setTranslation(c.x, c.y, c.z).setFriction(0.3), cuerpo);
    return cuerpo;
  }

  // los trozos sólidos alrededor de (x, z): el que se pisa se monta enseguida; los demás, uno por llamada
  function actualizar(x, z) {
    const quiero = new Set();
    let pendiente = null, mejor = Infinity;
    for (const t of CIUDAD.trozos) {
      const d = Math.hypot(Math.max(t.x0 - x, 0, x - t.x1), Math.max(t.z0 - z, 0, z - t.z1));   // distancia al borde del trozo
      if (d > F.radioCarga) continue;
      const k = t.i * CIUDAD.NTZ + t.j; quiero.add(k);
      if (!cargados.has(k) && d < mejor) { mejor = d; pendiente = t; }
    }
    if (pendiente) cargados.set(pendiente.i * CIUDAD.NTZ + pendiente.j, montaTrozo(pendiente));
    if (pendiente && mejor === 0) return actualizar(x, z);   // estaba encima: que no falte ninguno de los que se pisan
    for (const [k, cuerpo] of cargados) if (!quiero.has(k)) { mundo.removeRigidBody(cuerpo); cargados.delete(k); }
  }

  const paso = () => mundo.step();
  const estado = () => ({ trozos: cargados.size, colisionadores: mundo ? mundo.colliders.len() : 0 });

  return { disponible, crear, actualizar, paso, estado, TR };
})();

;
// Fans Of Taxi · ADAPTADOR del coche a Rapier: la física de verdad del coche del jugador. Una carrocería (un cuerpo rígido) con cuatro
// ruedas de rayo y suspensión (el controlador de vehículos de Rapier): sube cuestas, se inclina en las curvas, salta y vuelca de
// verdad, y choca con lo mismo que se ve (js/fisica/formas.js).
//
// El resto del juego no sabe nada de Rapier: sigue leyendo y escribiendo el mismo coche de siempre (x, y, z, ang, v, vl, aire,
// nitro...). Cada paso, este adaptador mira si alguien lo ha movido desde fuera (reaparecer, un choque con el tráfico, el rescate del
// agua) y se lo pasa a Rapier; luego aplica los mandos, avanza la física y vuelve a escribir el coche. Las cifras del manejo son las de
// TAXI.coche (aceleración, velocidad máxima, nitro, suelos) y las del chasis, TAXI.fisica.
'use strict';
const COCHE_RAPIER = (() => {
  const K = TAXI.coche, F = TAXI.fisica;
  const DELANTE = 0, DETRAS = 2;   // las ruedas 0 y 1 son las delanteras; 2 y 3, las traseras
  // dónde queda el suelo respecto al centro del cuerpo, con el coche quieto en llano: anclaje + suspensión algo comprimida + rueda
  const ALTO = -F.ruedaY + F.suspension * 0.8 + F.radioRueda;

  // --- cuaterniones y vectores (Rapier los da como { x, y, z, w })
  function rota(q, v) {
    const ix = q.w * v.x + q.y * v.z - q.z * v.y, iy = q.w * v.y + q.z * v.x - q.x * v.z, iz = q.w * v.z + q.x * v.y - q.y * v.x, iw = -q.x * v.x - q.y * v.y - q.z * v.z;
    return { x: ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y, y: iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z, z: iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x };
  }
  const deGiro = ang => ({ x: 0, y: Math.sin(ang / 2), z: 0, w: Math.cos(ang / 2) });
  const punto = (x, y, z) => ({ x, y, z });

  function crear(fisica, c) {
    const { R, mundo } = fisica;
    const cuerpo = mundo.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(c.x, c.y + ALTO + 0.2, c.z).setRotation(deGiro(c.ang)).setCanSleep(false).setCcdEnabled(true));
    // la inercia de una caja de esa masa, algo mayor de lado y de frente: el coche cabecea y se balancea, pero cuesta volcarlo
    const [a, b, l] = F.caja.map(m => m * 2), m = F.masa;
    const inercia = punto(m * (b * b + l * l) / 12 * 1.6, m * (a * a + l * l) / 12, m * (a * a + b * b) / 12 * 1.6);
    mundo.createCollider(R.ColliderDesc.cuboid(...F.caja).setTranslation(0, F.cajaAlto, 0).setMassProperties(m, punto(0, F.centroMasas, 0), inercia, { x: 0, y: 0, z: 0, w: 1 }).setFriction(0.2).setRestitution(0.05), cuerpo);
    const control = mundo.createVehicleController(cuerpo);
    control.indexUpAxis = 1; control.setIndexForwardAxis = 2;   // arriba es +y y adelante +z, como en el resto del juego
    const [ax, az] = F.ruedas;
    for (const [x, z] of [[-ax, az], [ax, az], [-ax, -az], [ax, -az]]) {
      control.addWheel(punto(x, F.ruedaY, z), punto(0, -1, 0), punto(-1, 0, 0), F.suspension, F.radioRueda);
      const i = control.numWheels() - 1;
      control.setWheelMaxSuspensionTravel(i, F.recorrido);
      control.setWheelSuspensionStiffness(i, F.dureza);
      control.setWheelSuspensionCompression(i, F.amortigua[0]);
      control.setWheelSuspensionRelaxation(i, F.amortigua[1]);
      control.setWheelFrictionSlip(i, F.agarre);
      control.setWheelSideFrictionStiffness(i, F.agarreLado);
      control.setWheelMaxSuspensionForce(i, m * K.gravedad * 4);
    }
    const v = { fisica, cuerpo, control, foto: null, enSuelo: true, aireT: 0, rampa: null };
    escribe(v, c);
    return v;
  }

  // --- si alguien ha movido el coche desde fuera (reaparecer, el rescate del agua, un choque con otro coche), Rapier se entera
  function siHaCambiado(v, c) {
    const f = v.foto; if (!f) return;
    const mueve = Math.hypot(c.x - f.x, c.z - f.z), gira = Math.abs(c.ang - f.ang) > 1e-6;
    if (mueve > 3 || gira || Math.abs(c.y - f.y) > 3) return recoloca(v, c);
    if (mueve > 1e-6 || Math.abs(c.v - f.v) > 1e-6 || Math.abs(c.vl - f.vl) > 1e-6) {   // un empujón: se desplaza y cambia de velocidad, sin girar
      const p = v.cuerpo.translation(), vel = v.cuerpo.linvel(), s = Math.sin(c.ang), co = Math.cos(c.ang);
      v.cuerpo.setTranslation(punto(p.x + c.x - f.x, p.y, p.z + c.z - f.z), true);
      v.cuerpo.setLinvel(punto(s * c.v + co * c.vl, vel.y, co * c.v - s * c.vl), true);
    }
  }
  function recoloca(v, c) {   // de pie, en el sitio y con la velocidad que diga el coche
    const s = Math.sin(c.ang), co = Math.cos(c.ang);
    c.aire = false; v.aireT = 0; v.volcadoT = 0;
    v.cuerpo.setTranslation(punto(c.x, c.y + ALTO + 0.2, c.z), true);
    v.cuerpo.setRotation(deGiro(c.ang), true);
    v.cuerpo.setLinvel(punto(s * c.v + co * c.vl, c.vy || 0, co * c.v - s * c.vl), true);
    v.cuerpo.setAngvel(punto(0, 0, 0), true);
    v.foto = { x: c.x, y: c.y, z: c.z, ang: c.ang, v: c.v, vl: c.vl };
  }
  // volcado (o de lado) y casi parado un par de segundos: se pone de pie donde está, como en cualquier juego de coches
  function siVolcado(v, c, dt) {
    const q = v.cuerpo.rotation(), arriba = 1 - 2 * (q.x * q.x + q.z * q.z);
    v.volcadoT = arriba < 0.3 && Math.hypot(c.v, c.vl) < 3 ? (v.volcadoT || 0) + dt : 0;
    if (v.volcadoT > F.volcado) { c.v = 0; c.vl = 0; c.vy = 0; c.y = CIUDAD.altura(c.x, c.z, c.y); recoloca(v, c); }
  }

  // --- los mandos: motor, freno, marcha atrás, dirección, derrape y nitro (las cifras de TAXI.coche, como el coche arcade)
  function mandos(v, c, e, dt, S) {
    const { control, cuerpo } = v, avance = c.v;
    c.usandoNitro = !!(e.nitro && c.nitro > 0 && avance > 1);
    if (c.usandoNitro) c.nitro = Math.max(0, c.nitro - K.nitroGasto * dt);
    else if (avance > K.vmax * K.nitroVelocidad.desde) c.nitro = Math.min(1, c.nitro + K.nitroVelocidad.carga * dt);
    const vmax = (c.usandoNitro ? K.vmaxNitro : K.vmax) * S[0];
    let empuje = e.gas * K.acel + (c.usandoNitro ? K.nitroAcel : 0), freno = 0;
    if (e.freno > 0) {
      if (avance > 0.5) freno = F.frenoFuerza * e.freno;
      else if (!e.gas && avance > -K.marchaAtras) empuje = -K.acel * 0.6 * e.freno;   // marcha atrás
    } else if (!e.gas && Math.abs(avance) > 0.2) freno = F.frenoFuerza * 0.1;   // el motor retiene
    if (avance > vmax) empuje = Math.min(empuje, 0);
    // la fuerza de cada rueda motriz (tracción a las cuatro: así no se encabrita): masa · aceleración repartida
    const fuerza = F.masa * empuje / 4;
    for (let i = 0; i < 4; i++) { control.setWheelEngineForce(i, fuerza); control.setWheelBrake(i, freno); }
    // dirección: mucho parado, menos cuanto más rápido (a giroCae ya es la mitad); el derrape gira más
    const quiereDerrape = e.freno > 0 && Math.abs(e.giro) > 0.3 && avance > K.derrapeMin;
    if (quiereDerrape && !c.derrapando) v.sucesos.push('derrape-empieza');
    // una vez cruzado, el derrape sigue mientras se mantenga el volante hacia el mismo lado (sin freno): así se encadenan curvas
    const sigueDerrape = c.derrapando && Math.abs(e.giro) > 0.3 && Math.sign(e.giro) === c.ladoDerrape && ((c.derrapeT || 0) < F.derrapeSigue || Math.abs(c.vl) > 1) && avance > K.derrapeMin * 0.7;
    if (quiereDerrape && !c.derrapando) c.ladoDerrape = Math.sign(e.giro);
    c.derrapando = quiereDerrape || sigueDerrape;
    const angulo = e.giro * F.giroMax / (1 + Math.max(0, avance) / F.giroCae) * (c.derrapando ? K.derrapeGiro : 1);
    c.giroRuedas = lerp(c.giroRuedas || 0, angulo, Math.min(1, 12 * dt));
    for (let i = DELANTE; i < DELANTE + 2; i++) control.setWheelSteering(i, c.giroRuedas);
    // agarre: el del suelo; derrapando, las traseras patinan (el freno apenas frena: sirve para cruzar el coche, no para pararlo)
    const agarre = F.agarre * (S[2] === undefined ? 1 : S[2]);
    for (let i = 0; i < 4; i++) control.setWheelFrictionSlip(i, i >= DETRAS && c.derrapando ? F.agarreDerrape * (S[2] === undefined ? 1 : S[2]) : agarre);
    if (c.derrapando) { for (let i = 0; i < 4; i++) control.setWheelBrake(i, i < DETRAS ? freno * F.frenoDerrape : 0); c.nitro = Math.min(1, c.nitro + K.nitroCarga.derrape * dt); c.derrapeT = (c.derrapeT || 0) + dt; } else c.derrapeT = 0;
    // el rozamiento del aire y del suelo (TAXI.coche.rozamiento y el freno de cada suelo), y por encima de la velocidad máxima frena
    const vel = cuerpo.linvel(), roza = (K.rozamiento + S[1]) * dt + (avance > vmax ? (avance - vmax) / Math.max(avance, 1) * 2 * dt : 0);
    cuerpo.applyImpulse(punto(-vel.x * roza * F.masa, 0, -vel.z * roza * F.masa), true);
  }

  // --- ayudas de arcade: carga contra el suelo, menos balanceo con las ruedas abajo, y en el aire se endereza solo
  function ayudas(v, c, e, dt, enSuelo) {
    const { cuerpo } = v, q = cuerpo.rotation(), w = cuerpo.angvel(), arriba = rota(q, punto(0, 1, 0)), adelante = rota(q, punto(0, 0, 1));
    if (enSuelo) {
      const apoyo = F.apoyo * c.v * c.v * dt;
      cuerpo.applyImpulse(punto(-arriba.x * apoyo, -arriba.y * apoyo, -arriba.z * apoyo), true);
      const balanceo = w.x * adelante.x + w.y * adelante.y + w.z * adelante.z, quita = balanceo * Math.min(1, F.estabiliza * dt);
      // y el coche no hace trompos: el giro sobre sí mismo tiene un tope; derrapando, lo lleva el volante (cruzarse, aguantar,
      // y al soltar se endereza)
      let gy = clamp(w.y - adelante.y * quita, -F.giroTope, F.giroTope);
      if (c.derrapando) gy = lerp(gy, e.giro * F.giroDerrape, Math.min(1, F.derrapeMando * dt));
      v.giroQuerido = c.derrapando ? e.giro * F.giroDerrape : null;
      cuerpo.setAngvel(punto(w.x - adelante.x * quita, gy, w.z - adelante.z * quita), true);
    } else {
      // par que lleva «arriba» hacia el cielo: arriba × (0, 1, 0)
      const k = F.nivela * dt;
      cuerpo.setAngvel(punto(w.x * (1 - k * 0.3) - arriba.z * k, w.y, w.z * (1 - k * 0.3) + arriba.x * k), true);
    }
  }

  // derrapar es para ir rápido de lado, no para frenar: las ruedas de lado se comen mucha velocidad y se devuelve casi toda
  // (la dirección la pone la física; solo cambia cuánto corre)
  // `minima`: con gas, la rapidez que se garantiza (la de antes del paso menos derrapePierde): las traseras patinan y casi no empujan
  function conservaDerrape(v, antes, dt, minima) {
    const vel = v.cuerpo.linvel(), ahora = Math.hypot(vel.x, vel.z), previa = Math.hypot(antes.x, antes.z);
    if (ahora < 1) return;
    const rapidez = Math.max(minima, ahora >= previa ? ahora : ahora + (previa - ahora) * F.derrapeConserva);
    // la marcha sigue al morro con retraso (el coche va cruzado), pero nunca más cruzada que derrapeAngulo: así el derrape se
    // aguanta mientras se lleve el volante, en vez de acabar en un trompo o enderezarse solo
    const q = v.cuerpo.rotation(), adelante = rota(q, punto(0, 0, 1)), morro = Math.atan2(adelante.x, adelante.z);
    let rumbo = Math.atan2(antes.x, antes.z), dif = angulo(morro - rumbo);   // desde la marcha de antes del paso: las ruedas la enderezarían de golpe
    rumbo += Math.sign(dif) * Math.min(Math.abs(dif), F.derrapeRumbo * dt);
    dif = angulo(morro - rumbo);
    if (Math.abs(dif) > F.derrapeAngulo) rumbo = morro - Math.sign(dif) * F.derrapeAngulo;
    v.cuerpo.setLinvel(punto(Math.sin(rumbo) * rapidez, vel.y, Math.cos(rumbo) * rapidez), true);
    // y el morro gira lo que pide el volante (sin el empujón de las ruedas, que lo pasaba de vueltas)
    if (v.giroQuerido !== null) { const w = v.cuerpo.angvel(); v.cuerpo.setAngvel(punto(w.x, v.giroQuerido, w.z), true); }
  }
  const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));   // entre -π y π

  // --- después de la física: el coche de siempre a partir del cuerpo de Rapier
  function escribe(v, c) {
    const { cuerpo, control } = v, p = cuerpo.translation(), q = cuerpo.rotation(), vel = cuerpo.linvel();
    const arriba = rota(q, punto(0, 1, 0)), adelante = rota(q, punto(0, 0, 1));
    // el coche está donde tocaría el suelo bajo la carrocería (ahí pone la pantalla su malla)
    c.x = p.x - arriba.x * ALTO; c.y = p.y - arriba.y * ALTO; c.z = p.z - arriba.z * ALTO;
    c.ang = Math.atan2(adelante.x, adelante.z);
    const s = Math.sin(c.ang), co = Math.cos(c.ang);
    c.v = vel.x * s + vel.z * co; c.vl = vel.x * co - vel.z * s; c.vy = vel.y;
    c.rot = { x: q.x, y: q.y, z: q.z, w: q.w };
    c.pendiente = adelante.y / Math.max(0.1, Math.hypot(adelante.x, adelante.z));
    c.giro = cuerpo.angvel().y;
    let ruedas = 0; for (let i = 0; i < 4; i++) if (control.wheelIsInContact(i)) ruedas++;
    c.ruedasEnSuelo = ruedas;
    v.foto = { x: c.x, y: c.y, z: c.z, ang: c.ang, v: c.v, vl: c.vl };
  }

  // un paso: entrada { giro, gas, freno, nitro } como el coche arcade. Devuelve los sucesos (choque, roce-muro, salta, aterriza, agua)
  function paso(v, c, e, dt, mundo) {
    v.sucesos = [];
    siHaCambiado(v, c);
    FISICA_RAPIER.actualizar(c.x, c.z);
    const S = K.suelos[c.suelo] || K.suelos.asfalto;
    const inicio = v.cuerpo.linvel();
    mandos(v, c, e, dt, S);
    // las rampas de salto dan el mismo impulso que en el coche arcade (la cuña sola apenas levanta)
    if (!c.aire && c.v > 8 && mundo.rampas) for (const rp of mundo.rampas) if (rp !== v.rampa && COCHE.enRampa(c, rp)) {
      const vel = v.cuerpo.linvel(); v.cuerpo.setLinvel(punto(vel.x, Math.max(vel.y, c.v * K.salto), vel.z), true);
      v.rampa = rp; c.nitro = Math.min(1, c.nitro + K.nitroCarga.salto); v.sucesos.push('salta'); break;
    }
    ayudas(v, c, e, dt, !c.aire);
    const antes = Math.hypot(c.v, c.vl), velAntes = v.cuerpo.linvel();
    v.control.updateVehicle(dt);
    FISICA_RAPIER.paso();
    if (c.derrapando && !c.aire) conservaDerrape(v, velAntes, dt, e.gas ? Math.hypot(inicio.x, inicio.z) * (1 - F.derrapePierde * dt) : 0);
    escribe(v, c);
    // en el aire si ninguna rueda toca (con un poco de margen: un bache no es un salto)
    const aire = c.ruedasEnSuelo === 0;
    v.aireT = aire ? v.aireT + dt : 0;
    if (!c.aire && v.aireT > 0.15) c.aire = true;
    else if (c.aire && !aire) { c.aire = false; v.rampa = null; v.sucesos.push('aterriza'); }
    // un choque: la velocidad de lado a lado cae de golpe en un paso (los mandos no pueden quitar tanto)
    const vel = v.cuerpo.linvel(), golpe = Math.hypot(vel.x - velAntes.x, vel.z - velAntes.z);
    if (golpe > F.golpe && antes > 3) {
      c.golpe = antes;
      if (antes > K.choqueFuerte && (c.choqueT || 0) <= 0) { c.choqueT = 0.8; v.sucesos.push('choque'); } else v.sucesos.push('roce-muro');
    } else c.golpe = 0;
    c.choqueT = Math.max(0, (c.choqueT || 0) - dt);
    c.suelo = mundo.suelo ? mundo.suelo(c.x, c.z, c.y) : 'asfalto';
    if (c.suelo === 'agua' && !c.aire) v.sucesos.push('agua');
    siVolcado(v, c, dt);
    return v.sucesos;
  }

  return { crear, paso, recoloca, ALTO };
})();

;
// Fans Of Taxi · TROZOS: el mundo se monta por partes. Siempre está lo lejano: el suelo de todo el mundo (un vértice cada 16 m, color
// por vértice), todos los edificios como cajas lisas, todas las carreteras como cintas y los pinos y rocas del campo, en cuatro mallas
// sin contorno (así desde un mirador se ve el mundo entero y nada aparece de golpe). Alrededor del jugador se cargan los trozos de
// 256 m con detalle: el suelo pintado en un lienzo (calles, aceras, río, márgenes) sobre una rejilla con las alturas, y una malla con
// todo lo fijo del trozo (edificios, árboles, rocas, puentes, quitamiedos, túneles, miradores, rampas) más su contorno; lo lejano queda
// escondido dentro o debajo del detalle. Se monta un trozo por fotograma y se descargan los lejanos.
'use strict';
const TROZOS = (() => {
  const M = TAXI.mundo, TR = M.trozo;
  let T, escena, U, lejos, lejosMallas = [], cargados = new Map(), cola = [], ultimo = null;
  const COLOR = { asfalto: '#2a2438', acera: '#8a8399', hierba: '#3f7d3b', tierra: '#6b4f3a', nieve: '#e8e4f2', agua: '#1d3a6e', tunel: '#1a1426', roca: '#6e6478' };
  const colorSuelo = s => COLOR[s] || COLOR.hierba;

  function iniciar(three, esc, util) { T = three; escena = esc; U = util; montaLejos(); }

  // --- el suelo lejano: todo el mundo, sin detalle, con el color de cada suelo en los vértices
  function montaLejos() {
    const R = M.resLejos, A = CIUDAD.ancho, L = CIUDAD.largo, nx = Math.ceil(A / R), nz = Math.ceil(L / R);
    const geo = new T.PlaneGeometry(A, L, nx, nz); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new T.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + A / 2, z = pos.getZ(i) + L / 2;
      // siempre por debajo del suelo con detalle (que asomara entre sus vértices): el mínimo de la celda, y un poco más abajo
      let h = CIUDAD.alturaSuelo(x, z); for (const [dx, dz] of [[-R / 2, 0], [R / 2, 0], [0, -R / 2], [0, R / 2], [-R / 2, -R / 2], [R / 2, R / 2]]) h = Math.min(h, CIUDAD.alturaSuelo(x + dx, z + dz));
      pos.setY(i, h - 1.2);
      let s = CIUDAD.suelo(x, z); if (s === 'tierra' && CIUDAD.natural(x, z) > M.roca) s = 'roca';
      c.set(colorSuelo(s)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
    lejos = new T.Mesh(geo, recorta(new T.MeshLambertMaterial({ vertexColors: true }))); lejos.position.set(A / 2, 0, L / 2); escena.add(lejos);
    // los edificios de todo el mundo, un poco más pequeños y más bajos que los de verdad (quedan dentro cuando llega el detalle)
    const cajas = [];
    for (const e of [...CIUDAD.celdas.flatMap(m => m.edificios), ...CIUDAD.edificios]) { const y = basePlanta(e) - 1, alto = CIUDAD.alturaSuelo(e.x, e.z) + e.h - 1 - y; cajas.push(U.caja(e.color, [e.x, y + alto / 2, e.z], [e.w - 0.8, alto, e.d - 0.8])); }
    for (const p of CIUDAD.puentes) cajas.push(U.caja(0x4a4060, [p.x, p.y - 0.8, p.z], [p.ancho, 1, p.largo - 1], [0, p.ang, 0]));
    lejosMalla(cajas);
    // el campo: pinos y rocas, más pequeños que los de verdad
    const campo = [];
    for (const o of CIUDAD.campo) { const y = CIUDAD.alturaSuelo(o.x, o.z); if (o.tipo === 'roca') campo.push({ geo: new T.DodecahedronGeometry(o.radio * 0.8, 0), color: 0x6e6478, p: [o.x, y + o.alto * 0.25, o.z], r: [0, o.x, 0] }); else campo.push({ geo: new T.ConeGeometry(o.radio * 1.1, o.alto * 0.7, 5), color: 0x2f6e3a, p: [o.x, y + o.alto * 0.55, o.z] }); }
    lejosMalla(campo);
    // las carreteras: una cinta por tramo (sin los túneles), un poco por debajo del suelo con detalle y por encima del lejano
    const pts = [], col2 = [], c2 = new T.Color(colorSuelo('asfalto')), ct = new T.Color(colorSuelo('tierra')), n = CIUDAD.nodos;
    const cinta = (a, b, ancho, color, hunde) => {
      const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, k = Math.max(1, Math.ceil(L / 24));
      for (let i = 0; i < k; i++) {
        const t0 = i / k, t1 = (i + 1) / k, p0 = [lerp(a.x, b.x, t0), lerp(a.y, b.y, t0) - hunde, lerp(a.z, b.z, t0)], p1 = [lerp(a.x, b.x, t1), lerp(a.y, b.y, t1) - hunde, lerp(a.z, b.z, t1)];
        const ox = -uz * ancho / 2, oz = ux * ancho / 2;
        const v = [[p0[0] - ox, p0[1], p0[2] - oz], [p0[0] + ox, p0[1], p0[2] + oz], [p1[0] + ox, p1[1], p1[2] + oz], [p1[0] - ox, p1[1], p1[2] - oz]];
        for (const q of [0, 1, 2, 0, 2, 3]) { pts.push(...v[q]); col2.push(color.r, color.g, color.b); }
      }
    };
    for (const e of CIUDAD.aristas) if (e.tipo !== 'tunel' && e.margen > 0) cinta(n[e.a], n[e.b], e.ancho + e.margen * 2, ct, 0.5);
    for (const e of CIUDAD.aristas) if (e.tipo !== 'tunel' && e.tipo !== 'rampa') cinta(n[e.a], n[e.b], e.ancho, c2, 0.35);
    const gc = new T.BufferGeometry(); gc.setAttribute('position', new T.BufferAttribute(new Float32Array(pts), 3)); gc.setAttribute('color', new T.BufferAttribute(new Float32Array(col2), 3)); gc.computeVertexNormals();
    const mc = new T.Mesh(gc, recorta(new T.MeshLambertMaterial({ vertexColors: true }))); escena.add(mc); lejosMallas.push(mc);
  }
  function lejosMalla(piezas) { if (!piezas.length) return; const m = new T.Mesh(U.unir(piezas), new T.MeshLambertMaterial({ vertexColors: true })); escena.add(m); lejosMallas.push(m); }

  // el suelo lejano y sus carreteras no se pintan donde ya está el detalle seguro (cerca del jugador, con todo cargado): si no, en las
  // trincheras y los túneles asomaría por dentro (va por debajo, pero sus triángulos de 16 m no siguen un hoyo)
  const tapa = { jugador: { value: null }, radio: { value: 0 } };
  function recorta(mat) {
    tapa.jugador.value = tapa.jugador.value || new T.Vector2();
    mat.onBeforeCompile = sh => {
      sh.uniforms.uJug = tapa.jugador; sh.uniforms.uRad = tapa.radio;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMundo;').replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMundo;\nuniform vec2 uJug;\nuniform float uRad;').replace('void main() {', 'void main() {\n  if (distance(vMundo, uJug) < uRad) discard;');
    };
    return mat;
  }

  // --- qué trozos hacen falta ahora; se monta uno por llamada
  function actualizar(x, z) {
    const ci = Math.floor(x / TR), cj = Math.floor(z / TR);
    if (!ultimo || ultimo.ci !== ci || ultimo.cj !== cj || ultimo.n !== cargados.size) {
      ultimo = { ci, cj, n: cargados.size, x, z };
      const quiero = [];
      for (let i = ci - 2; i <= ci + 2; i++) for (let j = cj - 2; j <= cj + 2; j++) {
        if (i < 0 || j < 0 || i >= CIUDAD.NTX || j >= CIUDAD.NTZ) continue;
        const d = Math.hypot(Math.max(i * TR - x, 0, x - (i + 1) * TR), Math.max(j * TR - z, 0, z - (j + 1) * TR));   // distancia al borde del trozo
        if (d < M.radioCarga) quiero.push({ k: i * CIUDAD.NTZ + j, d });
      }
      quiero.sort((a, b) => a.d - b.d);
      cola = quiero.filter(q => !cargados.has(q.k)).map(q => q.k);
      for (const [k, tr] of cargados) if (!quiero.some(q => q.k === k)) { descarga(tr); cargados.delete(k); }
    }
    if (cola.length) { const k = cola.shift(); if (!cargados.has(k)) cargados.set(k, monta(CIUDAD.trozos[k])); }
    // con todo cargado, el detalle cubre hasta radioCarga desde donde se calculó; desde aquí, eso menos lo que se ha movido
    tapa.jugador.value.set(x, z); tapa.radio.value = cola.length ? 0 : Math.max(0, M.radioCarga - 60 - Math.hypot(x - ultimo.x, z - ultimo.z));
  }
  function descarga(tr) { for (const m of tr.mallas) { escena.remove(m); if (m.geometry) m.geometry.dispose(); const mat = m.material; if (mat) { if (mat.map) mat.map.dispose(); mat.dispose(); } } }

  // --- el suelo de un trozo: lienzo pintado sobre una rejilla con alturas
  function pinta(t) {
    const ppm = M.texturaPxPorMetro, c = document.createElement('canvas'); c.width = c.height = Math.ceil(TR * ppm);
    const g = c.getContext('2d'); g.scale(ppm, ppm); g.translate(-t.x0, -t.z0);
    // la base: qué suelo hay cada 8 m, sin las carreteras (pintadas aquí a cuadros de 8 m asomaban dientes de asfalto por los lados)
    for (let x = t.x0; x < t.x1; x += 8) for (let z = t.z0; z < t.z1; z += 8) { let s = CIUDAD.fondo(x + 4, z + 4); if (s === 'tierra' && CIUDAD.natural(x + 4, z + 4) > M.roca) s = 'roca'; g.fillStyle = colorSuelo(s); g.fillRect(x - 0.5, z - 0.5, 9, 9); }
    // el río
    g.strokeStyle = COLOR.agua; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < t.rio.length - 1; i++) { const a = t.rio[i], b = t.rio[i + 1]; if (Math.abs(a.z - b.z) > 45) continue; g.lineWidth = (a.ancho + b.ancho) / 2; g.beginPath(); g.moveTo(a.x, a.z); g.lineTo(b.x, b.z); g.stroke(); }
    // las celdas de las ciudades: acera y dentro
    for (const m of t.celdas) {
      g.fillStyle = COLOR.acera; g.fillRect(m.x0, m.z0, m.x1 - m.x0, m.z1 - m.z0);
      g.fillStyle = m.parque ? COLOR.hierba : CIUDAD.BARRIOS[m.barrio].suelo; g.fillRect(m.muro.x0, m.muro.z0, m.muro.x1 - m.muro.x0, m.muro.z1 - m.muro.z0);
      g.strokeStyle = '#20102c'; g.lineWidth = 0.35; g.strokeRect(m.x0, m.z0, m.x1 - m.x0, m.z1 - m.z0);
    }
    // las carreteras: margen de tierra fuera de las ciudades, asfalto, raya central
    const n = CIUDAD.nodos;
    const traza = (e, ancho, color, cap) => { const a = n[e.a], b = n[e.b]; g.strokeStyle = color; g.lineWidth = ancho; g.lineCap = cap; g.beginPath(); g.moveTo(a.x, a.z); g.lineTo(b.x, b.z); g.stroke(); };
    for (const e of t.aristas) if (e.margen > 0) traza(e, e.ancho + e.margen * 2, COLOR.tierra, 'round');
    for (const e of t.aristas) { if (e.tipo === 'tunel' || e.tipo === 'viaducto') continue; if (e.tipo === 'mirador') { const b = n[e.b]; g.fillStyle = '#9a93a8'; g.beginPath(); g.arc(b.x, b.z, e.ancho / 2, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#20102c'; g.lineWidth = 0.6; g.stroke(); continue; } traza(e, e.ancho, e.tipo === 'rampa' ? COLOR.tunel : COLOR.asfalto, e.margen > 0 ? 'round' : 'square'); }
    // escondites
    g.strokeStyle = '#4fc3d9'; g.lineWidth = 0.6; for (const e of t.escondites) { g.beginPath(); g.arc(e.x, e.z, e.radio, 0, Math.PI * 2); g.stroke(); }
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.flipY = false; return tex;
  }
  function suelo(t) {
    // las alturas y el hueco de las trincheras salen de REJILLA (las mismas que pisa la física)
    const r = REJILLA.deTrozo(t), geo = new T.PlaneGeometry(TR, TR, r.divisiones, r.divisiones); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + TR / 2, z = pos.getZ(i) + TR / 2; pos.setY(i, r.alto[i]); uv.setXY(i, x / TR, z / TR); }
    if (r.conTrinchera) { const quedan = []; REJILLA.triangulos(t, (a, b, c) => quedan.push(a, b, c)); geo.setIndex(quedan); }
    geo.computeVertexNormals();
    const m = new T.Mesh(geo, new T.MeshLambertMaterial({ map: pinta(t) }));
    m.position.set(t.x0 + TR / 2, 0, t.z0 + TR / 2); return m;
  }

  // --- todo lo fijo del trozo en una malla con color por vértice, más su contorno
  function fijo(t) {
    const piezas = [], cruces = new Set();
    const al = (x, z) => CIUDAD.alturaSuelo(x, z);
    for (const m of t.celdas) {
      for (const e of m.edificios) { const y = basePlanta(e) - 1, alto = al(e.x, e.z) + e.h - y; piezas.push(U.caja(e.color, [e.x, y + alto / 2, e.z], [e.w, alto, e.d])); }
      for (const a of m.arboles) arbol(piezas, a.x, al(a.x, a.z), a.z, a.radio, a.alto, false);
    }
    for (const e of t.edificios) { const y = basePlanta(e) - 1, alto = al(e.x, e.z) + e.h - y; piezas.push(U.caja(e.color, [e.x, y + alto / 2, e.z], [e.w, alto, e.d])); }
    for (const o of t.campo) { const y = al(o.x, o.z); if (o.tipo === 'roca') piezas.push({ geo: new T.DodecahedronGeometry(o.radio, 0), color: 0x6e6478, p: [o.x, y + o.alto * 0.3, o.z], r: [0, o.x, 0] }); else arbol(piezas, o.x, y, o.z, o.radio, o.alto, true); }
    for (const p of t.puentes) {
      piezas.push(U.caja(0x4a4060, [p.x, p.y - 0.6, p.z], [p.ancho + 1, 1.2, p.largo], [0, p.ang, 0]));
      for (const lado of [-1, 1]) { const s = Math.sin(p.ang), co = Math.cos(p.ang); piezas.push(U.caja(0xffcb3d, [p.x + co * lado * (p.ancho / 2 + 0.5), p.y + 0.6, p.z - s * lado * (p.ancho / 2 + 0.5)], [0.6, 1.2, p.largo], [0, p.ang, 0])); }
    }
    for (const mi of t.miradores) { piezas.push(U.caja(0xffcb3d, [mi.x, mi.y + 1.6, mi.z], [0.3, 3.2, 0.3]), U.caja(0xff4b5c, [mi.x, mi.y + 3.3, mi.z], [2.2, 1, 0.2], [0, mi.ang + Math.PI / 2, 0])); for (let k = 0; k < 10; k++) { const a = mi.ang - 0.9 + k * 0.2, x = mi.x + Math.cos(a) * mi.radio, z = mi.z + Math.sin(a) * mi.radio; piezas.push(U.caja(0xcdb9ea, [x, mi.y + 0.5, z], [0.3, 1, 0.3])); } }
    // quitamiedos: una barra blanca con postes cada 8 m
    for (const q of t.quitamiedos) {
      const dx = q.bx - q.ax, dz = q.bz - q.az, L = Math.hypot(dx, dz); if (L < 1) continue; const ang = Math.atan2(dx, dz), incl = Math.atan2(q.yb - q.ya, L);
      piezas.push(U.caja(0xfff6ea, [(q.ax + q.bx) / 2, (q.ya + q.yb) / 2 + 0.8, (q.az + q.bz) / 2], [0.14, 0.3, L], [-incl, ang, 0, 'YXZ']));
      for (let s = 4; s < L; s += 8) { const u = s / L; piezas.push(U.caja(0x6a5a86, [lerp(q.ax, q.bx, u), lerp(q.ya, q.yb, u) + 0.45, lerp(q.az, q.bz, u)], [0.2, 0.9, 0.2], [0, ang, 0])); }
    }
    // el portal de cada boca de túnel: un dintel sobre el fondo de la trinchera
    for (const e of t.aristas) if (e.tipo === 'rampa') for (const id of [e.a, e.b]) { const m = CIUDAD.nodos[id]; if (!m.boca || m.x < t.x0 || m.x >= t.x1 || m.z < t.z0 || m.z >= t.z1 || cruces.has('portal' + id)) continue; cruces.add('portal' + id); const o = CIUDAD.nodos[e.a === id ? e.b : e.a], ang = Math.atan2(o.x - m.x, o.z - m.z); const r = (e.a === id ? e.recorte[0] : e.recorte[1]) || 0, ux = Math.sin(ang), uz = Math.cos(ang), px = m.x + ux * r, pz = m.z + uz * r, techo = m.y + 8, cima = Math.max(techo + 1, CIUDAD.natural(px, pz) + 1.5, CIUDAD.natural(m.x, m.z) + 1.5), fondo = Math.max(2 * r + 1, 9); piezas.push(U.caja(0x5b5668, [px - ux * fondo / 2, (techo + cima) / 2, pz - uz * fondo / 2], [Math.max(e.ancho + 4, 2 * r + 2), cima - techo, fondo], [0, ang, 0]), U.caja(0xffcb3d, [px + ux * 0.1, techo + 0.4, pz + uz * 0.1], [e.ancho + 2, 0.8, 0.4], [0, ang, 0])); }
    for (const e of t.escondites) piezas.push(U.caja(0x4fc3d9, [e.x, al(e.x, e.z) + 2.5, e.z - e.radio + 1], [0.3, 5, 0.3]), U.caja(0x4fc3d9, [e.x, al(e.x, e.z) + 5.4, e.z - e.radio + 1], [2.4, 1.4, 0.3]));
    // las luces del techo de los túneles (el túnel en sí es una cinta, ver js/cintas/)
    for (const e of t.aristas) {
      if (e.tipo !== 'tunel') continue;
      const a = CIUDAD.nodos[e.a], b = CIUDAD.nodos[e.b];
      if (a.x < t.x0 || a.x >= t.x1 || a.z < t.z0 || a.z >= t.z1) continue;   // cada tramo lo pone el trozo de su primer nudo
      const ang = Math.atan2(b.x - a.x, b.z - a.z);
      for (let k = 10; k < e.largo - 5; k += 20) { const q = k / e.largo; piezas.push(U.caja(0xfff1a8, [lerp(a.x, b.x, q), CIUDAD.alturaArista(e, q) + 7.6, lerp(a.z, b.z, q)], [2.4, 0.3, 1], [0, ang, 0])); }
    }
    const mallas = [];
    if (piezas.length) { const g = U.mallaConBorde(U.unir(piezas), 0.12); g.position.set(0, 0, 0); escena.add(g); mallas.push(g.children[0], g.children[1]); g.userData.grupo = true; mallas.push(g); }
    for (const m of CINTAS_MALLA.deTrozo(T, t)) { escena.add(m); mallas.push(m); }
    return mallas;
  }
  // la altura del suelo en la esquina más baja de un edificio (en cuesta, que no quede colgando)
  function basePlanta(e) {
    let y = Infinity;
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.5, 0.5]) y = Math.min(y, CIUDAD.alturaSuelo(e.x + sx * e.w, e.z + sz * e.d));
    return y;
  }
  function arbol(piezas, x, y, z, radio, alto, pino) {
    piezas.push(U.cil(0x7a4a2a, [x, y + alto * 0.25, z], 0.4, alto * 0.5, null, 6));
    if (pino) piezas.push({ geo: new T.ConeGeometry(radio * 1.3, alto * 0.75, 7), color: 0x2f6e3a, p: [x, y + alto * 0.62, z] });
    else piezas.push({ geo: new T.DodecahedronGeometry(radio, 0), color: 0x3f9a3a, p: [x, y + alto * 0.5 + radio * 0.6, z] });
  }
  function monta(t) {
    const s = suelo(t); escena.add(s);
    return { t, mallas: [s, ...fijo(t)] };
  }
  const estado = () => ({ cargados: cargados.size, cola: cola.length, tubos: [...cargados.values()].reduce((a, tr) => a + tr.mallas.reduce((b, m) => b + (m.userData.tubo || 0), 0), 0) });
  return { iniciar, actualizar, estado };
})();

;
// Fans Of Taxi · MAPA: el minimapa de solo calles, como un mapa de móvil: el mundo entero se dibuja una vez en un lienzo (calles por
// su anchura, túneles a rayas, río y mar, parques, manzanas) y cada fotograma se recorta la ventana alrededor del jugador, con el norte
// arriba: tú (triángulo amarillo), el destino, los pasajeros que esperan, la policía que te persigue y las salidas de los eventos.
'use strict';
const MAPA = (() => {
  const ESC = 3;   // píxeles por... al revés: metros por píxel del mapa grande
  let fondo, lienzo, g, lado = 150, metros = 320;
  function montar(canvas) {
    lienzo = canvas; g = canvas.getContext('2d'); lado = canvas.width;
    const M = CIUDAD; fondo = document.createElement('canvas'); fondo.width = Math.ceil(M.ancho / ESC); fondo.height = Math.ceil(M.largo / ESC);
    const f = fondo.getContext('2d'); f.scale(1 / ESC, 1 / ESC);
    f.fillStyle = '#1d3a6e'; f.fillRect(0, 0, M.ancho, M.largo);
    // tierra: por celdas de 16 m
    for (let x = 0; x < M.ancho; x += 16) for (let z = 0; z < M.largo; z += 16) { const t = CIUDAD.tierra(x + 8, z + 8); if (t < 0.5) continue; const h = CIUDAD.natural(x + 8, z + 8); f.fillStyle = h > M.nieve ? '#efe9f6' : h > M.roca ? '#c9bfd6' : '#e8e4da'; f.fillRect(x, z, 17, 17); }
    for (const m of CIUDAD.celdas) { f.fillStyle = m.parque ? '#bfe3a6' : '#d9d3e3'; f.fillRect(m.x0, m.z0, m.x1 - m.x0, m.z1 - m.z0); }
    f.lineCap = 'round'; f.lineJoin = 'round'; f.strokeStyle = '#5aa0e0';
    for (let i = 0; i < CIUDAD.rio.length - 1; i++) { const a = CIUDAD.rio[i], b = CIUDAD.rio[i + 1]; f.lineWidth = (a.ancho + b.ancho) / 2; f.beginPath(); f.moveTo(a.x, a.z); f.lineTo(b.x, b.z); f.stroke(); }
    const n = CIUDAD.nodos;
    const traza = (e, ancho, color, dash) => { const a = n[e.a], b = n[e.b]; f.strokeStyle = color; f.lineWidth = ancho; f.setLineDash(dash || []); f.beginPath(); f.moveTo(a.x, a.z); f.lineTo(b.x, b.z); f.stroke(); };
    for (const e of CIUDAD.aristas) if (e.tipo !== 'tunel' && e.tipo !== 'rampa') traza(e, Math.max(9, e.ancho * 1.3), '#8f86a3');
    for (const e of CIUDAD.aristas) if (e.tipo !== 'tunel' && e.tipo !== 'rampa' && e.tipo !== 'mirador') traza(e, Math.max(6, e.ancho * 1.1), e.tipo === 'avenida' || e.tipo === 'anillo' || e.tipo === 'enlace' ? '#fff6ea' : '#f4f0e8');
    for (const e of CIUDAD.aristas) if (e.tipo === 'tunel' || e.tipo === 'rampa') traza(e, 7, '#8a6fe0', [12, 10]);
    f.setLineDash([]);
    for (const m of CIUDAD.miradores) { f.fillStyle = '#ffcb3d'; f.beginPath(); f.arc(m.x, m.z, m.radio, 0, Math.PI * 2); f.fill(); }
  }
  const punto = (x, z, cx, cz, esc) => [lado / 2 + (x - cx) * esc, lado / 2 + (z - cz) * esc];
  function pinta(estado) {
    if (!fondo) return;
    const j = estado.jugador, esc = lado / metros, cx = j.x, cz = j.z;
    g.clearRect(0, 0, lado, lado);
    g.save(); g.beginPath(); g.arc(lado / 2, lado / 2, lado / 2 - 2, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#1d3a6e'; g.fillRect(0, 0, lado, lado);
    const sx = (cx - metros / 2) / ESC, sz = (cz - metros / 2) / ESC, s = metros / ESC;
    g.imageSmoothingEnabled = true; g.drawImage(fondo, sx, sz, s, s, 0, 0, lado, lado);
    const dibuja = (x, z, color, r) => { const [px, pz] = punto(x, z, cx, cz, esc); g.fillStyle = color; g.strokeStyle = '#20102c'; g.lineWidth = 1.5; g.beginPath(); g.arc(px, pz, r, 0, Math.PI * 2); g.fill(); g.stroke(); };
    for (const s of estado.salidas || []) if (Math.abs(s.x - cx) < metros && Math.abs(s.z - cz) < metros) dibuja(s.x, s.z, s.tipo === 'turno' ? '#ffcb3d' : s.tipo === 'sprint' ? '#7ee04a' : '#2e8bff', 4);
    for (const p of estado.pasajeros) dibuja(p.x, p.z, '#' + p.tramo.color.toString(16).padStart(6, '0'), 3);
    for (const c of estado.conductores) if (c.tipo === 'policia' && c.persigue) dibuja(c.coche.x, c.coche.z, '#ff4b5c', 3.5);
    if (estado.destino) dibuja(estado.destino.x, estado.destino.z, '#' + (estado.destino.color || 0xffcb3d).toString(16).padStart(6, '0'), 5);
    // tú: un triángulo que mira adonde vas
    g.save(); g.translate(lado / 2, lado / 2); g.rotate(-j.ang + Math.PI); g.fillStyle = '#ffcb3d'; g.strokeStyle = '#20102c'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 7); g.lineTo(0, 4); g.lineTo(-6, 7); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.restore();
    g.strokeStyle = '#20102c'; g.lineWidth = 3; g.beginPath(); g.arc(lado / 2, lado / 2, lado / 2 - 2, 0, Math.PI * 2); g.stroke();
  }
  return { montar, pinta };
})();

;
// Fans Of Taxi · HUD: lo que se escribe encima del 3D: dinero y combo, el reloj del turno o del evento, el pasajero que llevas, la búsqueda
// (llamas dibujadas, nada de emojis), el nitro, la radio de Lola (frases que ayudan o distraen), los avisos de propina, el velocímetro
// con la altitud, el minimapa (MAPA), el medidor de fluidez (fps, llamadas de dibujo, trozos cargados) y los botones del móvil. Todo el
// texto pasa por tr().
'use strict';
const HUD = (() => {
  const $ = id => document.getElementById(id);
  let avisos = [], radioT = 0, fpsMuestras = [], msMuestras = [], ultimoFps = 0;
  function montar() {
    $('capa').innerHTML = `
      <div id="arriba">
        <div class="caja" id="dinero"><b class="ol" id="dinero-n">0</b><small id="combo"></small></div>
        <div class="caja reloj" id="reloj" hidden><b class="ol" id="reloj-n">60</b><small id="reloj-t"></small></div>
        <div class="caja" id="busqueda"><div id="llamas"></div><small id="busqueda-t"></small></div>
      </div>
      <canvas id="mapa" width="150" height="150"></canvas>
      <div id="pasajero" class="caja" hidden><i id="pas-color"></i><div><b id="pas-nombre"></b><small id="pas-dest"></small></div></div>
      <div id="radio" hidden><i>LOLA</i><span id="radio-t"></span></div>
      <div id="avisos"></div>
      <div id="centro" hidden></div>
      <div id="abajo">
        <div id="medidor" title=""><b id="fps">60</b><small id="dibujo"></small></div>
        <div id="velo"><b class="ol" id="velo-n">0</b><small>km/h · <span id="alt">0</span> m</small><div id="nitro"><i></i></div></div>
      </div>
      <div id="mandos" class="${CONTROLES.tactil || 'ontouchstart' in window ? '' : 'oculto'}">
        <div class="lado"><button id="b-izq" class="ol" aria-label="${tr('Izquierda')}">◀</button><button id="b-der" class="ol" aria-label="${tr('Derecha')}">▶</button></div>
        <div class="lado"><button id="b-nitro" class="ol">${tr('NITRO')}</button><button id="b-freno" class="ol">${tr('FRENO')}</button><button id="b-gas" class="ol">${tr('GAS')}</button></div>
      </div>
      <button id="b-accion" class="ol" hidden></button>
      <button id="b-coche" tabindex="-1"></button>`;
    pintaLlamas(0); MAPA.montar($('mapa'));
  }
  // las llamas de la búsqueda, dibujadas en canvas con el contorno de la serie
  function pintaLlamas(nivel, teVen) {
    const max = TAXI.policia.porNivel.length - 1, cont = $('llamas'); cont.innerHTML = '';
    for (let i = 1; i <= max; i++) {
      const c = document.createElement('canvas'); c.width = c.height = 28; const g = c.getContext('2d');
      g.lineWidth = 3; g.strokeStyle = '#20102c'; g.fillStyle = i <= nivel ? (teVen ? '#ff4b5c' : '#ff7a1a') : '#3e2363';
      g.beginPath(); g.moveTo(14, 3); g.quadraticCurveTo(24, 12, 20, 20); g.quadraticCurveTo(18, 25, 14, 25); g.quadraticCurveTo(6, 25, 7, 17); g.quadraticCurveTo(8, 12, 11, 10); g.quadraticCurveTo(10, 14, 13, 14); g.quadraticCurveTo(15, 10, 14, 3); g.closePath(); g.fill(); g.stroke();
      if (i <= nivel) { g.fillStyle = '#ffcb3d'; g.beginPath(); g.moveTo(14, 13); g.quadraticCurveTo(18, 17, 16, 21); g.quadraticCurveTo(12, 22, 12, 18); g.closePath(); g.fill(); }
      cont.appendChild(c);
    }
  }
  function aviso(texto, clase = '') { const el = document.createElement('div'); el.className = 'aviso ol ' + clase; el.textContent = texto; $('avisos').prepend(el); avisos.push(el); setTimeout(() => el.classList.add('fuera'), 1400); setTimeout(() => el.remove(), 1900); while (avisos.length > 4) avisos.shift().remove(); }
  function radio(texto, segundos = 4) { $('radio').hidden = false; $('radio-t').textContent = texto; radioT = segundos; }
  function centro(html) { const el = $('centro'); el.hidden = !html; el.innerHTML = html || ''; }
  function accion(texto) { const b = $('b-accion'); b.hidden = !texto; if (texto) b.textContent = texto; }
  let nivelPintado = -1, teVenPintado = null;
  function pinta(estado, dt, t0) {
    const ev = estado.eventos, pol = estado.policia, j = estado.jugador;
    $('dinero-n').textContent = fmt(ev.dinero) + ' €';
    $('combo').textContent = ev.combo > 1 ? 'x' + ev.combo + ' ' + tr('combo') : (ev.activo ? tr('ganado') + ' ' + fmt(ev.ganado) : '');
    const r = $('reloj'); r.hidden = !ev.activo;
    if (ev.activo) {
      const a = ev.activo; let n = '', t = '';
      if (a.tipo === 'turno') { n = Math.ceil(a.reloj); t = tr('TURNO') + ' · ' + a.viajes + ' ' + tr('viajes'); r.classList.toggle('poco', a.reloj < 10); }
      else if (a.tipo === 'sprint') { n = a.cuenta > 0 ? Math.ceil(a.cuenta) : a.t.toFixed(1); t = tr('PUESTO') + ' ' + (a.puesto || 1) + '/' + (TAXI.eventos.sprint.rivales + 1); }
      else if (a.tipo === 'huida') { n = Math.ceil(a.t); t = tr('HUIDA'); }
      $('reloj-n').textContent = n; $('reloj-t').textContent = t;
    }
    if (pol.nivel !== nivelPintado || pol.teVen !== teVenPintado) { pintaLlamas(pol.nivel, pol.teVen); nivelPintado = pol.nivel; teVenPintado = pol.teVen; }
    $('busqueda-t').textContent = pol.nivel > 0 ? (pol.teVen ? tr('TE VEN') : tr('escapando') + ' ' + Math.max(0, Math.ceil(pol.enfriar - pol.enfriando))) : '';
    const p = estado.pasajero; $('pasajero').hidden = !p;
    if (p) { $('pas-color').style.background = '#' + p.tramo.color.toString(16).padStart(6, '0'); $('pas-nombre').textContent = tr(p.tipo.nombre); const q = Math.max(0, p.paciencia - p.viaje); $('pas-dest').textContent = tr('paciencia') + ' ' + Math.ceil(q) + ' s · ' + Math.round(p.distancia) + ' m'; }
    $('velo-n').textContent = Math.round(Math.abs(j.v) * 3.6); $('alt').textContent = Math.round(j.y);
    MAPA.pinta(estado); $('nitro').firstElementChild.style.width = (j.nitro * 100) + '%'; $('nitro').classList.toggle('usando', !!j.usandoNitro);
    if (radioT > 0) { radioT -= dt; if (radioT <= 0) $('radio').hidden = true; }
    // fluidez
    fpsMuestras.push(dt); if (fpsMuestras.length > 40) fpsMuestras.shift();
    if (t0 !== undefined) { msMuestras.push(performance.now() - t0); if (msMuestras.length > 40) msMuestras.shift(); }   // cuánto JS lleva cada fotograma (sin la GPU)
    ultimoFps += dt; if (ultimoFps > 0.5) { ultimoFps = 0; const f = fpsMuestras.length / fpsMuestras.reduce((a, b) => a + b, 0); $('fps').textContent = Math.round(f); $('medidor').className = f >= 50 ? 'bien' : f >= 28 ? 'justo' : 'mal'; const i = ESCENA.info(), tz = TROZOS.estado(), ms = msMuestras.length ? msMuestras.reduce((a, b) => a + b, 0) / msMuestras.length : 0; $('dibujo').textContent = i.calls + ' ' + tr('dibujos') + ' · ' + (i.tris / 1000).toFixed(0) + 'k · ' + tz.cargados + ' ' + tr('trozos') + ' · JS ' + ms.toFixed(1) + ' ms · ×' + i.res.toFixed(2); }
  }
  // el botón de cambiar de coche dice cuál llevas
  function coche(nombre) { $('b-coche').textContent = tr('COCHE') + ': ' + tr(nombre); }
  return { montar, pinta, aviso, radio, centro, accion, coche };
})();

;
// Fans Of Taxi · PRINCIPAL: arranca todo (espera a three.js, monta la ciudad, el HUD y los mandos), lleva el bucle con paso fijo (la lógica
// va a 60 pasos por segundo pase lo que pase; la pantalla pinta lo que puede) y reparte los sucesos: propinas y combo, la radio de Lola,
// arrancar y terminar eventos, la policía, el guardado del dinero. Es el único archivo que conoce a todos los demás.
'use strict';
(() => {
  const DT = TAXI.paso;
  let jugador, fisico = null, mundo, acumulado = 0, ultimo = 0, temblor = 0, lolaT = 0, salidaCerca = null, parado = 0, zonaT = 0, zonaVista = null;
  const nombreZona = z => z && z.startsWith('Mirador de ') ? tr('Mirador de') + ' ' + tr(z.slice(11)) : tr(z);
  const LOLA = {
    bienvenida: ['Hola, soy Lola, desde la emisora. Microblizz quiere cambiar los taxis por robots. Tú eres el último con conductor.', 'Párate en una parada de taxi para empezar el turno. Los corredores aparcados son una carrera; la patrulla, una huida.'],
    turno: ['Los pasajeros rojos van lejos y pagan bien. Los verdes, al lado. Tú verás.', 'Frena y gira: derrapar carga el nitro.', 'Pasa rozando a los coches: propina. Chócalos: adiós combo.'],
    distrae: ['¿Sabías que la Torre Microblizz tiene 90 plantas y ningún ascensor que funcione?', 'Hoy el CEO ha despedido a alguien por respirar. Era yo. Otra vez.', 'Por el parque se llega antes. O no. Prueba.', 'Hay una rampa en el Centro. No digo dónde. Bueno, al norte.', 'Bajo las avenidas hay túneles. Se entra por la circunvalación. Cruzan la ciudad sin semáforos ni poli.', 'Desde los miradores de la montaña se ve cada ciudad. Y se cae uno si se despista.', 'El río baja de la montaña hasta la bahía. No es un atajo. Lo digo por experiencia.'],
    zona: ['Bienvenido a {zona}.'],
    poli: ['Patrulla de Microblizz detrás. Son becarios: pierden el norte en la primera curva.', 'Si te ven, te siguen. Escóndete en un parking y espera.', 'Empújalos contra un muro. Se les cae el servidor.'],
    escapado: ['Limpio. Ya no te buscan.'], parado: ['Te han parado. Lo del evento se lo queda Microblizz, claro.'],
  };
  const frase = lista => HUD.radio(tr(lista[(Math.random() * lista.length) | 0]));

  function iniciar() {
    mundo = { altura: CIUDAD.altura, suelo: CIUDAD.suelo, cerca: CIUDAD.cerca, nodoCercano: CIUDAD.nodoCercano, nodos: CIUDAD.nodos, rampas: CIUDAD.rampas, ancho: CIUDAD.ancho, largo: CIUDAD.largo, semilla: TAXI.mundo.semilla };
    const sale = CIUDAD.salida();
    jugador = COCHE.nuevo(sale.x, sale.z, sale.ang, { masa: 1.1 }); jugador.y = CIUDAD.altura(jugador.x, jugador.z); zonaVista = CIUDAD.zona(sale.x, sale.z);
    // la física de verdad (Rapier) si se ha cargado (ver index.html); si no, el coche arcade de siempre
    if (FISICA_RAPIER.disponible()) fisico = COCHE_RAPIER.crear(FISICA_RAPIER.crear(), jugador);
    EVENTOS.crear(mundo.semilla); EVENTOS.dinero = SAVE.dinero;
    TRAFICO.crear(mundo, jugador); POLICIA.crear(mundo, jugador); PASAJEROS.crear(mundo.semilla);
    ESCENA.iniciar(document.getElementById('lienzo'));
    HUD.montar(); CONTROLES.montar();
    if (CIUDAD.estaciones.length) montaEstaciones();
    document.getElementById('b-accion').addEventListener('click', CONTROLES.pulsaAccion);
    HUD.coche(GARAJE.de(SAVE.coche).nombre); document.getElementById('b-coche').addEventListener('click', cambiaCoche);
    if (typeof RENDIMIENTO !== 'undefined') RENDIMIENTO.activar({ juego: 'taxi' });
    if (typeof REPORTE !== 'undefined') REPORTE.activar({ datos: datosReporte, captura: ESCENA.captura });
    if (CIUDAD.mapa === 'ciudad') { HUD.radio(tr(LOLA.bienvenida[0]), 7); setTimeout(() => HUD.radio(tr(LOLA.bienvenida[1]), 7), 7500); }
    requestAnimationFrame(cuadro);
  }
  // --- circuito de pruebas: ir a una estación, y reaparecer en la última por la que se ha pasado
  let ultimaEstacion = null;
  function coloca(e) {
    Object.assign(jugador, { x: e.x, z: e.z, ang: e.ang, v: 0, vl: 0, vy: 0, aire: false });
    jugador.y = CIUDAD.altura(e.x, e.z, e.y);   // con `y`, la carretera a esa altura (bajo tierra)
    if (fisico) COCHE_RAPIER.recoloca(fisico, jugador);   // de pie aunque estuviera volcado
    ultimaEstacion = e;
    HUD.aviso(tr('Estación') + ' ' + e.numero + ': ' + tr(e.nombre), 'grande tiempo');
  }
  function montaEstaciones() {
    ultimaEstacion = CIUDAD.estaciones[0];
    ESTACIONES_MENU.montar({ estaciones: CIUDAD.estaciones, ir: coloca, reaparecer: () => coloca(ultimaEstacion) });
  }
  function apuntaEstacion() {   // al pasar cerca de una estación, esa es el punto de reaparición
    for (const e of CIUDAD.estaciones) if (e !== ultimaEstacion && Math.hypot(e.x - jugador.x, e.z - jugador.z) < 12) { ultimaEstacion = e; HUD.aviso(tr('Estación') + ' ' + e.numero + ': ' + tr(e.nombre), 'tiempo'); }
  }
  const otrosCoches = () => TRAFICO.coches.map(c => c.coche).concat(POLICIA.patrullas.map(p => p.coche), EVENTOS.rivales.map(r => r.coche));

  function pasoLogica() {
    const e = CONTROLES.leer();
    // arrancar un evento: parado en una salida y acción (o quedarse quieto un segundo)
    salidaCerca = EVENTOS.activo ? null : EVENTOS.cerca(jugador);
    if (salidaCerca && COCHE.rapidez(jugador) < 2) { parado += DT; if (e.accion || parado > 1) { const a = EVENTOS.arrancar(salidaCerca, jugador); if (a) { HUD.aviso(tr(a.nombre), 'grande'); play('select'); if (a.tipo === 'turno') frase(LOLA.turno); if (a.tipo === 'huida') frase(LOLA.poli); } parado = 0; } } else parado = 0;
    HUD.accion(salidaCerca && !EVENTOS.activo ? tr('EMPEZAR') + ': ' + tr(salidaCerca.nombre) : '');
    // el coche
    for (const s of fisico ? COCHE_RAPIER.paso(fisico, jugador, e, DT, mundo) : COCHE.paso(jugador, e, DT, mundo)) {
      if (s === 'choque') { EVENTOS.corta(); temblor = 0.6; play('slam'); HUD.aviso(tr('CHOQUE'), 'mal'); }
      else if (s === 'salta') { play('jump'); }
      else if (s === 'aterriza') { if (jugador.golpe === 0 && jugador.vueloT > 0.35) { HUD.aviso(tr('SPEEDRUN') + ' +' + Math.round(TAXI.propinas.salto * EVENTOS.estado().combo), 'bien'); EVENTOS.propina('salto'); } jugador.vueloT = 0; }
      else if (s === 'agua') { COCHE.rescata(jugador, mundo); EVENTOS.corta(); HUD.aviso(tr('CHAPUZÓN'), 'mal grande'); play('womp'); temblor = 0.5; }
    }
    jugador.vueloT = jugador.aire ? (jugador.vueloT || 0) + DT : 0;
    // el letrero de la zona al entrar (ciudad, montaña, mirador)
    zonaT += DT; if (zonaT > 0.5) { zonaT = 0; if (CIUDAD.estaciones.length) apuntaEstacion(); const z = CIUDAD.zona(jugador.x, jugador.z); if (z && z !== zonaVista) { zonaVista = z; HUD.aviso(nombreZona(z), 'grande tiempo'); HUD.radio(tr(LOLA.zona[0]).replace('{zona}', nombreZona(z)), 4); if (z.startsWith('Mirador')) play('summon'); } }
    if (jugador.derrapando && jugador.derrapeT > TAXI.propinas.derrapeMin && !jugador.derrapePagado) { jugador.derrapePagado = true; HUD.aviso(tr('CLIP VIRAL') + ' +' + Math.round(TAXI.propinas.derrape * EVENTOS.estado().combo), 'bien'); EVENTOS.propina('derrape'); }
    if (!jugador.derrapando) jugador.derrapePagado = false;
    // el tráfico
    for (const s of TRAFICO.paso(DT, mundo, jugador, POLICIA.patrullas.map(p => p.coche).concat(EVENTOS.rivales.map(r => r.coche)))) {
      if (s === 'roce') { jugador.nitro = Math.min(1, jugador.nitro + TAXI.coche.nitroCarga.roce); HUD.aviso(tr('CASI BANEADO') + ' +' + Math.round(TAXI.propinas.roce * EVENTOS.estado().combo), 'bien'); EVENTOS.propina('roce'); play('pop'); }
      else if (s === 'choque-trafico') { EVENTOS.corta(); temblor = 0.4; play('hit'); }
    }
    // la policía
    for (const s of POLICIA.paso(DT, mundo, jugador, TRAFICO.coches.map(c => c.coche).concat(EVENTOS.rivales.map(r => r.coche)))) {
      if (s === 'visto') { HUD.aviso(tr('¡TE HAN VISTO!'), 'mal'); play('womp'); frase(LOLA.poli); }
      else if (s === 'escapado') { HUD.aviso(tr('ESCAPADO'), 'bien'); play('heal'); frase(LOLA.escapado); }
      else if (s === 'derribo') { jugador.nitro = Math.min(1, jugador.nitro + TAXI.coche.nitroCarga.derribo); SAVE.derribos++; HUD.aviso(tr('DERRIBO') + ' +' + Math.round(TAXI.propinas.derribo * EVENTOS.estado().combo), 'bien grande'); EVENTOS.propina('derribo'); play('boom'); temblor = 0.8; }
      else if (s === 'choque-policia') { play('clank'); temblor = 0.3; }
      else if (s === 'parado') { frase(LOLA.parado); if (EVENTOS.activo) fin(EVENTOS.termina('parado')); else HUD.aviso(tr('TE HAN PARADO'), 'mal grande'); }
    }
    // el evento en marcha
    for (const s of EVENTOS.paso(DT, mundo, jugador, otrosCoches())) {
      if (s.tipo === 'dinero') { if (s.etiqueta && !['roce', 'salto', 'derrape', 'derribo'].includes(s.etiqueta)) HUD.aviso(tr(s.etiqueta) + ' +' + fmt(s.cuanto), 'bien grande'); }
      else if (s.tipo === 'sube') { HUD.radio(tr(s.pasajero.tipo.nombre) + ': ' + tr(s.pasajero.tipo.sube), 4); play('card'); }
      else if (s.tipo === 'baja') { HUD.radio(tr(s.pasajero.tipo.nombre) + ': ' + tr(s.pasajero.tipo.baja), 4); HUD.aviso('+' + s.segundos + ' s', 'tiempo'); SAVE.viajes++; play('acorn'); }
      else if (s.tipo === 'harto') { HUD.aviso(tr('SE HA BAJADO'), 'mal'); EVENTOS.corta(); play('deny'); }
      else if (s.tipo === 'ya') { HUD.aviso(tr('¡YA!'), 'grande'); play('deploy'); }
      else if (s.tipo === 'fin') fin(s);
    }
    // Lola distrae de vez en cuando
    lolaT += DT; if (lolaT > 28) { lolaT = 0; if (Math.random() < 0.6) frase(LOLA.distrae); }
    temblor = Math.max(0, temblor - DT * 2);
  }
  function fin(s) {
    const ev = s.evento, clave = ev.tipo + (ev.nombre || '');
    let texto;
    if (s.como === 'parado') texto = tr('TE HAN PARADO') + '<small>' + tr('pierdes') + ' ' + fmt(s.perdido) + ' €</small>';
    else if (ev.tipo === 'turno') texto = tr('FIN DEL TURNO') + '<small>' + ev.viajes + ' ' + tr('viajes') + ' · ' + fmt(s.ganado) + ' €' + (txRecord(clave, s.ganado) ? ' · ' + tr('RÉCORD') : '') + '</small>';
    else if (ev.tipo === 'sprint') texto = tr('PUESTO') + ' ' + ev.puestoFinal + '<small>' + fmt(s.ganado) + ' €</small>';
    else texto = tr('HUIDA') + ': ' + tr(s.como === 'escapado' ? 'ESCAPADO' : 'AGUANTADO') + '<small>' + fmt(s.ganado) + ' €</small>';
    HUD.centro('<b class="ol">' + texto + '</b>'); setTimeout(() => HUD.centro(''), 3500);
    SAVE.dinero = EVENTOS.dinero; txGuarda(); play(s.como === 'parado' ? 'despido' : 'summon');
  }
  // para los reportes de prueba (core/js/sistema/reporte-prueba.js): dónde está el jugador y cómo va, y una traza por segundo
  let trazaT = 0, fpsReporte = 0;
  // la caja negra: lo que cambia en la partida (evento, búsqueda de la policía, pasajero, física), una vez por cambio y no por segundo
  const visto = {};
  function apuntaCambios() {
    const ahora = { evento: EVENTOS.activo ? EVENTOS.activo.tipo : 'ninguno', busqueda: POLICIA.estado().nivel, pasajero: !!PASAJEROS.dentro, zona: CIUDAD.zona(jugador.x, jugador.z) };
    for (const k of Object.keys(ahora)) if (visto[k] !== ahora[k]) { visto[k] = ahora[k]; REPORTE.suceso('cambio', { que: k, a: ahora[k] }); }
  }
  // el botón de cambiar de coche: pasa al siguiente del garaje, lo recuerda y cambia el aspecto (la conducción es la misma)
  function cambiaCoche(e) { if (e && e.currentTarget) e.currentTarget.blur();   // sin foco: si no, la barra espaciadora (el freno) volvería a pulsarlo
    const c = GARAJE.siguiente(SAVE.coche); SAVE.coche = c.id; txGuarda(); ESCENA.ponCoche(c.id); HUD.coche(c.nombre); play('card'); }
  const datosReporte = () => { const i = ESCENA.info(), tz = TROZOS.estado(); return { x: Math.round(jugador.x), y: Math.round(jugador.y * 10) / 10, z: Math.round(jugador.z), ang: Math.round(jugador.ang * 100) / 100, v: Math.round(jugador.v * 10) / 10, suelo: jugador.suelo, zona: CIUDAD.zona(jugador.x, jugador.z), fps: fpsReporte, dibujos: i.calls, tris: i.tris, res: i.res, trozos: tz.cargados, evento: EVENTOS.activo ? EVENTOS.activo.tipo : null, busqueda: POLICIA.estado().nivel, pasajero: !!PASAJEROS.dentro, fisica: fisico ? 'rapier' : 'arcade' }; };
  function cuadro(t) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.1, (t - ultimo) / 1000 || 0); ultimo = t; acumulado += dt;
    fpsReporte = Math.round(fpsReporte * 0.95 + (dt > 0 ? 1 / dt : 0) * 0.05); trazaT += dt;
    if (trazaT >= 1 && typeof REPORTE !== 'undefined') { trazaT = 0; apuntaCambios(); REPORTE.traza({ t: Math.round(t / 1000), x: Math.round(jugador.x), z: Math.round(jugador.z), y: Math.round(jugador.y), v: Math.round(jugador.v), fps: fpsReporte, suelo: jugador.suelo }); }
    let pasos = 0; while (acumulado >= DT && pasos < 4) { pasoLogica(); acumulado -= DT; pasos++; }
    if (pasos === 4) acumulado = 0;   // el navegador se ha atascado: no intentar recuperar el tiempo
    const dentro = PASAJEROS.dentro, activo = EVENTOS.activo;
    const camino = dentro ? dentro.camino : activo && activo.tipo === 'sprint' ? activo.ruta.slice(activo.siguiente - 1).map(id => CIUDAD.nodos[id]) : null;
    const destino = dentro ? { x: dentro.destino.x, z: dentro.destino.z, y: dentro.destino.y, color: dentro.tramo.color } : activo && activo.tipo === 'sprint' ? { x: activo.meta.x, z: activo.meta.z, y: activo.meta.y, color: 0x7ee04a } : null;
    const estado = { jugador, conductores: TRAFICO.coches.concat(POLICIA.patrullas, EVENTOS.rivales), caidas: POLICIA.caidas, pasajeros: PASAJEROS.esperando, camino, destino, temblor, eventos: EVENTOS.estado(), policia: POLICIA.estado(), pasajero: dentro, salidas: EVENTOS.salidas };
    ESCENA.sincroniza(estado, dt); HUD.pinta(estado, dt, t);
  }
  const listo = () => (window.THREE ? iniciar() : window.addEventListener('three-listo', iniciar, { once: true }));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', listo); else listo();
})();
