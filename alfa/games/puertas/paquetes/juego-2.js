// Fans Of · paquete games/puertas/paquetes/juego-2.js (construir, ADR 276): 10 archivos; la tabla de líneas va en games/puertas/paquetes/juego-2.js.lineas.json
// Puertas Giratorias · adaptador · ALMACÉN LOCAL: el récord (mejor puntuación y si ya se jugó alguna vez, para la ayuda del principio)
// en el localStorage de este móvil, con la clave de AJUSTES.guardado (`for-puertas-v1`). Sin almacenamiento (modo privado) o con el
// JSON roto se juega igual, sin guardar.
'use strict';
PG.creaAlmacenLocal = (clave, almacenamiento) => ({
  carga() {
    try { return JSON.parse(almacenamiento.getItem(clave)) || { record: 0, partidas: 0 }; } catch (e) { return { record: 0, partidas: 0 }; }   // sin almacenamiento o JSON roto: de cero
  },
  guarda(datos) {
    try { almacenamiento.setItem(clave, JSON.stringify(datos)); return true; } catch (e) { return false; }   // sin almacenamiento: se juega igual
  },
});

;
// Puertas Giratorias · adaptador · MUÑECO 3D: la gente de la cola en 3D sencillo (cajas y esferas, pocos polígonos) con la cara seria
// pintada en una textura: ojos de punto y boca recta, sin gestos. Lo gracioso es el contraste con el golpe: al salir volando, cada
// brazo y pierna se agita por su cuenta como un trapo. Los jetas llevan traje de un color al azar con insignia redonda (sin letras
// ni logos); la gente normal, ropa de calle y su papel VERDE bien a la vista. Arte provisional hasta que lo haga Yoshi (tarea 881).
'use strict';
// los colores de un visitante salen de sus números (color, piel) para que no cambien entre fotogramas
PG.coloresDe = (v, persona) => {
  const traje = PG.TRAJES[v.color % PG.TRAJES.length];
  return {
    piel: PG.PIELES[v.piel % PG.PIELES.length], pelo: ['#2b1d14', '#5a3a22', '#9a9a9a', '#1b1b1b', '#b8743a'][v.color % 5],
    ropa: persona.jeta || persona.traje ? traje : PG.ROPA[v.color % PG.ROPA.length], otro: PG.TRAJES[(v.color + 3) % PG.TRAJES.length],
  };
};
PG.creaFabricaMunecos = THREE => {
  const geo = {
    caja: new THREE.BoxGeometry(1, 1, 1),
    bola: new THREE.SphereGeometry(1, 14, 10),
    cil: new THREE.CylinderGeometry(1, 1, 1, 10),
  };
  const materiales = new Map();
  const mat = color => {
    if (!materiales.has(color)) materiales.set(color, new THREE.MeshLambertMaterial({ color }));
    return materiales.get(color);
  };
  const caras = new Map();
  // la cara: ojos de punto y boca recta (los jetas, con media sonrisa y una ceja arriba). Se pinta una vez por piel y tipo.
  function cara(piel, jeta) {
    const clave = piel + (jeta ? 'j' : 'n');
    if (caras.has(clave)) return caras.get(clave);
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = piel; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#1b1420';
    g.beginPath(); g.arc(44, 58, 6, 0, Math.PI * 2); g.arc(84, 58, 6, 0, Math.PI * 2); g.fill();
    g.fillRect(32, jeta ? 38 : 44, 24, 5); g.fillRect(72, jeta ? 34 : 44, 24, 5);
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(60, 66, 9, 18);   // la nariz, solo una sombra
    g.fillStyle = '#5a2a2a'; g.fillRect(48, 96, 34, 5);
    if (jeta) g.fillRect(80, 92, 8, 5);   // la media sonrisa del que se va a colar
    const tex = new THREE.CanvasTexture(c);
    const m = [mat(piel), mat(piel), mat(piel), mat(piel), new THREE.MeshLambertMaterial({ map: tex }), mat(piel)];
    caras.set(clave, m);
    return m;
  }
  function pieza(forma, color, x, y, z, ex, ey, ez, padre) {
    const m = new THREE.Mesh(geo[forma], Array.isArray(color) ? color : mat(color));
    m.position.set(x, y, z); m.scale.set(ex, ey, ez);
    padre.add(m);
    return m;
  }
  // una articulación: un grupo vacío en el hombro o la cadera del que cuelga el brazo o la pierna
  function articulacion(padre, x, y, z) { const a = new THREE.Group(); a.position.set(x, y, z); padre.add(a); return a; }

  // ---- lo que llevan en la mano, delante del pecho (en el grupo del torso)
  const OBJETOS = {
    turno: t => { const p = pieza('caja', '#3ccf5a', 0.05, 0.05, 0.26, 0.26, 0.34, 0.02, t); p.rotation.z = -0.15; pieza('caja', '#e9ffe9', 0.05, 0.1, 0.275, 0.18, 0.03, 0.01, t).rotation.z = -0.15; },
    caja: t => { pieza('caja', '#c8914f', 0, -0.02, 0.3, 0.5, 0.32, 0.34, t); pieza('bola', '#ffd23f', 0.1, 0.2, 0.3, 0.06, 0.06, 0.06, t); },
    chaqueta: (t, c) => pieza('caja', c.otro, -0.13, 0.02, 0.01, 0.2, 0.56, 0.3, t),
    sobre: t => pieza('caja', '#d9b56a', 0.05, 0, 0.26, 0.3, 0.18, 0.02, t),
    cafe: t => pieza('cil', '#ffffff', 0.2, 0.02, 0.24, 0.05, 0.12, 0.05, t),
    maletin: t => pieza('caja', '#2a2a2a', 0.26, -0.32, 0.12, 0.08, 0.32, 0.42, t),
    globos: t => { pieza('bola', '#ff5a5a', 0.3, 0.85, 0.1, 0.16, 0.19, 0.16, t); pieza('bola', '#ffd23f', 0.48, 0.72, 0.05, 0.15, 0.18, 0.15, t); },
    camara: t => { pieza('caja', '#333a44', 0, 0.12, 0.28, 0.3, 0.2, 0.18, t); pieza('cil', '#9fd3ff', 0, 0.12, 0.4, 0.07, 0.06, 0.07, t).rotation.x = Math.PI / 2; },
    nada: () => {},
    bombilla: t => { pieza('bola', '#fff27a', 0.22, 0.5, 0.22, 0.14, 0.16, 0.14, t); pieza('cil', '#9a9a9a', 0.22, 0.34, 0.22, 0.06, 0.08, 0.06, t); },
    enchufe: t => { pieza('caja', '#f4f4f4', 0, 0.06, 0.28, 0.34, 0.34, 0.08, t); pieza('cil', '#1b1420', -0.07, 0.06, 0.33, 0.03, 0.04, 0.03, t).rotation.x = Math.PI / 2; pieza('cil', '#1b1420', 0.07, 0.06, 0.33, 0.03, 0.04, 0.03, t).rotation.x = Math.PI / 2; },
    avion: t => { pieza('caja', '#7d8a96', 0, 0.06, 0.3, 0.12, 0.1, 0.5, t); pieza('caja', '#7d8a96', 0, 0.06, 0.3, 0.6, 0.03, 0.14, t); pieza('caja', '#7d8a96', 0, 0.14, 0.1, 0.03, 0.14, 0.1, t); },
    carta: t => pieza('caja', '#ffffff', 0, 0.02, 0.26, 0.26, 0.2, 0.02, t),
    microfono: t => { pieza('cil', '#1b1420', 0.2, 0.18, 0.26, 0.02, 0.3, 0.02, t); pieza('bola', '#555b66', 0.2, 0.36, 0.26, 0.07, 0.07, 0.07, t); pieza('caja', '#ff8a1f', 0.2, 0.26, 0.26, 0.15, 0.06, 0.15, t); },
    carpeta: t => pieza('caja', '#2f8fd8', 0, 0.02, 0.26, 0.32, 0.4, 0.04, t),
    movil: t => { pieza('cil', '#1b1420', 0.22, 0.4, 0.2, 0.015, 0.6, 0.015, t); pieza('caja', '#22262e', 0.22, 0.72, 0.2, 0.12, 0.2, 0.02, t); },
  };
  const PELOS = {
    calvo: (c, a) => { pieza('caja', c.pelo, -0.19, 0, 0, 0.04, 0.1, 0.2, a); pieza('caja', c.pelo, 0.19, 0, 0, 0.04, 0.1, 0.2, a); },
    corto: (c, a) => pieza('caja', c.pelo, 0, 0.16, -0.02, 0.4, 0.1, 0.42, a),
    tupe: (c, a) => { pieza('caja', c.pelo, 0, 0.16, -0.02, 0.4, 0.1, 0.42, a); pieza('caja', c.pelo, 0, 0.24, 0.12, 0.34, 0.14, 0.18, a); },
    raya: (c, a) => pieza('caja', c.pelo, 0.02, 0.17, -0.02, 0.42, 0.08, 0.42, a),
    mono: (c, a) => { pieza('caja', c.pelo, 0, 0.16, -0.02, 0.4, 0.1, 0.42, a); pieza('bola', c.pelo, 0, 0.26, -0.14, 0.1, 0.1, 0.1, a); },
    gorra: (c, a) => { pieza('caja', '#e2452f', 0, 0.17, 0, 0.4, 0.1, 0.4, a); pieza('caja', '#e2452f', 0, 0.13, 0.24, 0.36, 0.03, 0.18, a); },
  };

  // persona: la ficha de datos; c: los colores (los mismos que daba coloresDe en 2D)
  function crea(persona, c) {
    const raiz = new THREE.Group(), cuerpo = new THREE.Group();
    raiz.add(cuerpo);
    const traje = persona.jeta || persona.traje, pantalon = traje ? '#22232b' : '#3d4a66';
    const cadera = articulacion(cuerpo, 0, 0.86, 0);
    const piernaI = articulacion(cadera, -0.11, 0, 0), piernaD = articulacion(cadera, 0.11, 0, 0);
    for (const p of [piernaI, piernaD]) { pieza('caja', pantalon, 0, -0.4, 0, 0.17, 0.8, 0.2, p); pieza('caja', '#1b1420', 0, -0.82, 0.05, 0.18, 0.08, 0.3, p); }
    const torso = articulacion(cadera, 0, 0, 0);
    pieza('caja', c.ropa, 0, 0.3, 0, 0.46, 0.62, 0.26, torso);
    if (traje) {
      pieza('caja', '#ffffff', 0, 0.48, 0.131, 0.12, 0.2, 0.01, torso);
      pieza('caja', persona.jeta ? '#ffd23f' : '#d8262e', 0, 0.36, 0.135, 0.06, 0.3, 0.01, torso);
      pieza('bola', c.otro, 0.14, 0.48, 0.135, 0.03, 0.03, 0.01, torso);   // la insignia: solo un color, nunca siglas
    }
    const cabeza = articulacion(torso, 0, 0.62, 0);
    pieza('caja', c.piel, 0, 0.02, 0, 0.1, 0.1, 0.1, cabeza);   // el cuello
    const craneo = articulacion(cabeza, 0, 0.2, 0);
    pieza('caja', cara(c.piel, persona.jeta), 0, 0, 0, 0.36, 0.38, 0.36, craneo);
    (PELOS[persona.pelo] || PELOS.corto)(c, craneo);
    const brazoI = articulacion(torso, -0.29, 0.56, 0), brazoD = articulacion(torso, 0.29, 0.56, 0);
    for (const b of [brazoI, brazoD]) { pieza('caja', c.ropa, 0, -0.26, 0, 0.12, 0.56, 0.14, b); pieza('bola', c.piel, 0, -0.56, 0, 0.07, 0.07, 0.07, b); }
    (OBJETOS[persona.objeto] || OBJETOS.nada)(torso, c);
    const partes = { cuerpo, cadera, torso, cabeza, brazoI, brazoD, piernaI, piernaD };
    return { raiz, partes, semilla: Math.random() * 10 };
  }

  // ---- las posturas: se ponen cada fotograma a partir del tiempo
  const sujeta = p => { p.brazoI.rotation.set(-1.1, 0, 0.25); p.brazoD.rotation.set(-1.1, 0, -0.25); };   // agarrando lo que llevan
  const POSTURAS = {
    anda(m, t) {
      const p = m.partes, f = Math.sin(t * 7 + m.semilla);
      p.piernaI.rotation.set(f * 0.5, 0, 0); p.piernaD.rotation.set(-f * 0.5, 0, 0); sujeta(p);
      p.cuerpo.position.y = Math.abs(f) * 0.03; p.torso.rotation.set(0, 0, 0); p.cabeza.rotation.set(0, 0, 0);
    },
    quieto(m, t, prisa) {
      const p = m.partes;
      p.piernaI.rotation.set(0, 0, 0); p.piernaD.rotation.set(prisa ? Math.max(0, Math.sin(t * 14)) * -0.3 : 0, 0, 0); sujeta(p);
      p.cuerpo.position.y = 0; p.cabeza.rotation.set(0, prisa ? Math.sin(t * 3) * 0.3 : 0, 0);
    },
    // como un trapo: cada articulación se agita a su ritmo, cada vez menos
    trapo(m, t, fuerza = 1) {
      const p = m.partes, s = m.semilla, a = fuerza * Math.max(0.25, 1 - t * 0.5);
      const ag = (k, amp) => Math.sin(t * (9 + k) + s * k) * amp * a;
      p.brazoI.rotation.set(-2 + ag(1, 1.6), ag(2, 0.8), 0.9 + ag(3, 1.2)); p.brazoD.rotation.set(-2 + ag(4, 1.6), ag(5, 0.8), -0.9 + ag(6, 1.2));
      p.piernaI.rotation.set(ag(7, 1.4), 0, 0.4 + ag(8, 0.6)); p.piernaD.rotation.set(ag(9, 1.4), 0, -0.4 + ag(10, 0.6));
      p.torso.rotation.set(ag(11, 0.6), 0, ag(12, 0.4)); p.cabeza.rotation.set(ag(13, 0.9), ag(14, 0.7), 0);
    },
  };
  return { crea, pose: (m, nombre, t, extra) => POSTURAS[nombre](m, t, extra) };
};

;
// Puertas Giratorias · adaptador · DECORADO 3D: lo que no se mueve de la escena (la calle con sus edificios, la alfombra, la cristalera
// con su cartel, el suelo y las paredes del vestíbulo) y la puerta giratoria: cuatro hojas de cristal que giran sobre su eje y la
// barra roja de bloquear. pinta(inst) cambia colores y cartel al pasar de institución; puerta(giro, bloqueada) la mueve cada fotograma.
// La puerta está en el origen del mundo y la calle hacia z negativas.
'use strict';
PG.creaDecorado3d = (T, escena) => {
  const mat = (color, extra = {}) => new T.MeshLambertMaterial({ color, ...extra });
  const caja = (m, ex, ey, ez, x, y, z, padre = escena) => {
    const n = new T.Mesh(new T.BoxGeometry(ex, ey, ez), m); n.position.set(x, y, z); padre.add(n); return n;
  };
  const M = { pared: mat('#2b3f66'), suelo: mat('#c9b37a'), calle: mat('#8f8474'), alfombra: mat('#b5263a'), oro: mat('#c9a227'), cristal: mat('#bfe6ff', { transparent: true, opacity: 0.18, depthWrite: false }), hoja: mat('#bfe6ff', { transparent: true, opacity: 0.28, depthWrite: false }), barra: mat('#e2452f') };

  // ---- la calle: el suelo, la alfombra hasta la puerta y dos filas de edificios
  caja(M.calle, 40, 0.1, 50, 0, -0.05, -25);
  caja(M.alfombra, 2.4, 0.02, 30, 0, 0.01, -15);
  const COLORES_EDIFICIO = ['#7d6a8a', '#5d6b8a', '#8a6a5d', '#6a8a7a', '#9a8a6a'];
  const ventanas = mat('#ffe9a8');
  for (let i = 0; i < 14; i++) {
    const lado = i % 2 ? 1 : -1, z = -8 - Math.floor(i / 2) * 5.5, alto = 5 + ((i * 37) % 7);
    caja(mat(COLORES_EDIFICIO[i % 5]), 4.5, alto, 5, lado * (5.5 + (i % 3)), alto / 2, z);
    for (let f = 1; f < alto - 1; f += 1.6) caja(ventanas, 0.05, 0.6, 3, lado * (3.2 + (i % 3)), f, z);
  }
  caja(mat('#6b5f7d'), 30, 9, 2, 0, 4.5, -46);

  // ---- la cristalera con su cartel, y el vestíbulo
  caja(M.cristal, 18, 3.6, 0.04, 0, 1.8, 0);
  for (const x of [-8.6, -5, -1.75, 1.75, 5, 8.6]) caja(M.oro, 0.12, 3.6, 0.12, x, 1.8, 0.02);
  caja(M.oro, 18, 0.14, 0.14, 0, 3.6, 0.02);
  caja(M.pared, 18, 4, 0.3, 0, 5.6, 0.1);
  caja(M.suelo, 18, 0.1, 12, 0, -0.04, 6);
  caja(M.pared, 0.3, 8, 12, -9, 4, 6); caja(M.pared, 0.3, 8, 12, 9, 4, 6);
  const lienzoCartel = document.createElement('canvas'); lienzoCartel.width = 1024; lienzoCartel.height = 192;
  const texCartel = new T.CanvasTexture(lienzoCartel);
  const cartel = new T.Mesh(new T.PlaneGeometry(4.6, 0.86), new T.MeshBasicMaterial({ map: texCartel, transparent: true }));
  cartel.position.set(0, 4.35, 0.27); escena.add(cartel);

  // ---- la puerta giratoria
  const puerta = new T.Group(); escena.add(puerta);
  const cil = (r, h, m, y) => { const n = new T.Mesh(new T.CylinderGeometry(r, r, h, 28), m); n.position.y = y; puerta.add(n); return n; };
  cil(1.55, 0.22, M.oro, 2.75); cil(1.5, 0.02, mat('#3a2f22'), 0.01);
  const hojas = new T.Group(); puerta.add(hojas);
  for (let k = 0; k < 4; k++) {
    const h = new T.Group(); h.rotation.y = k * Math.PI / 2; hojas.add(h);
    caja(M.hoja, 1.42, 2.6, 0.03, 0.72, 1.35, 0, h);
    caja(M.oro, 0.06, 2.6, 0.06, 1.42, 1.35, 0, h); caja(M.oro, 1.42, 0.06, 0.06, 0.72, 0.1, 0, h); caja(M.oro, 1.42, 0.06, 0.06, 0.72, 2.6, 0, h);
  }
  caja(M.oro, 0.1, 2.7, 0.1, 0, 1.35, 0, puerta);
  const barra = caja(M.barra, 3.2, 0.18, 0.18, 0, 1.15, -1.6, puerta);
  hojas.rotation.y = Math.PI / 4;

  function pintaCartel(inst) {
    const g = lienzoCartel.getContext('2d');
    g.clearRect(0, 0, 1024, 192);
    g.font = '400 120px "Luckiest Guy", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 14; g.strokeStyle = '#1b1420'; g.strokeText(tr(inst.nombre), 512, 104);
    g.fillStyle = inst.colores.acento; g.fillText(tr(inst.nombre), 512, 104);
    texCartel.needsUpdate = true;
  }
  let ultima = null;
  // si la letra aún no ha llegado, el cartel se vuelve a pintar en cuanto llega
  if (document.fonts) document.fonts.load('120px "Luckiest Guy"').then(() => { if (ultima) pintaCartel(ultima); }).catch(e => console.error(e));

  return {
    pinta(inst) {
      escena.background = new T.Color(inst.colores.cielo);
      escena.fog = new T.Fog(inst.colores.cielo, 30, 60);
      M.pared.color.set(inst.colores.pared); M.suelo.color.set(inst.colores.suelo);
      ultima = inst; pintaCartel(inst);
    },
    puerta(giro, bloqueada) { hojas.rotation.y += giro; barra.visible = bloqueada; },
  };
};

;
// Puertas Giratorias · adaptador · CAPA 2D: lo que va pintado por encima de la escena 3D, en un lienzo transparente del mismo tamaño:
// el bocadillo del primero de la cola (con lo que dice), los letreros de puntos, los billetes, las estrellas, las tarjetas de
// fansof.games que salen en las buenas patadas y el destello rojo de los fallos. La escena 3D le dice dónde cae cada cabeza.
'use strict';
PG.creaCapa2d = lienzo => {
  const g = lienzo.getContext('2d');
  let W = 360, H = 640, dpr = 1;
  const fx = { particulas: [], textos: [], flash: null };

  function ajusta() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = lienzo.clientWidth || 360; H = lienzo.clientHeight || 640;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
  }
  function parte(texto, max) {
    const lineas = [''];
    for (const p of texto.split(' ')) {
      const prueba = lineas.at(-1) ? lineas.at(-1) + ' ' + p : p;
      if (g.measureText(prueba).width > max && lineas.at(-1)) lineas.push(p); else lineas[lineas.length - 1] = prueba;
    }
    return lineas;
  }
  // donde: la cabeza en la pantalla ({ x, y } en píxeles CSS) o null si no se ve
  function bocadillo(texto, donde) {
    if (!donde) return;
    const tam = Math.round(Math.max(11, W * 0.03));   // pequeño: que tape poco la escena (Pepins, 16-12)
    g.font = `700 ${tam}px "Baloo 2", sans-serif`;
    const lineas = parte(texto, W * 0.42), an = Math.max(...lineas.map(l => g.measureText(l).width)) + tam * 1.2, al = lineas.length * tam * 1.1 + tam * 0.7;
    const x = PG.limita(donde.x - an / 2, 6, W - an - 6), y = PG.limita(donde.y - al - 16, H * 0.2, H * 0.7);
    g.fillStyle = '#ffffff'; g.strokeStyle = '#1b1420'; g.lineWidth = 2;
    g.beginPath(); g.roundRect(x, y, an, al, 8); g.fill(); g.stroke();
    const px = PG.limita(donde.x, x + 14, x + an - 14);
    g.beginPath(); g.moveTo(px - 8, y + al - 1); g.lineTo(px, y + al + 8); g.lineTo(px + 8, y + al - 1); g.fill();
    g.fillStyle = '#1b1420'; g.textAlign = 'center';
    lineas.forEach((l, i) => g.fillText(l, x + an / 2, y + tam * 1.05 + i * tam * 1.1));
  }
  function letrero(texto, color, tam = 1) {
    fx.textos.push({ texto, color, tam, x: W / 2, y: H * (0.25 + 0.06 * (fx.textos.length % 3)), vida: 1.1 });   // uno debajo de otro si coinciden
  }
  function suelta(n, tipo) {
    for (let i = 0; i < n; i++) {
      fx.particulas.push({ tipo, x: W / 2, y: H * 0.5, vx: (Math.random() - 0.5) * W * 0.9, vy: -H * (0.3 + Math.random() * 0.5), giro: Math.random() * 6, vida: 1.2 + Math.random() * 0.6 });
    }
  }
  function particulas(dt) {
    fx.particulas = fx.particulas.filter(p => (p.vida -= dt) > 0);
    for (const p of fx.particulas) {
      p.vy += H * 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.giro += dt * 5;
      g.save(); g.translate(p.x, p.y); g.rotate(p.giro);
      if (p.tipo === 'billete') { g.fillStyle = '#3ccf5a'; g.fillRect(-12, -6, 24, 12); g.fillStyle = '#1f7a35'; g.fillRect(-4, -3, 8, 6); }
      else if (p.tipo === 'estrella') { g.fillStyle = '#ffd23f'; g.fillRect(-6, -6, 12, 12); }
      else { g.fillStyle = '#ffffff'; g.fillRect(-34, -14, 68, 28); g.fillStyle = '#e2452f'; g.font = '700 11px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.fillText('fansof.games', 0, 4); }
      g.restore();
    }
  }
  function textos(dt) {
    fx.textos = fx.textos.filter(t => (t.vida -= dt) > 0);
    g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#1b1420';
    for (const t of fx.textos) {
      g.font = `${Math.round(W * 0.085 * t.tam)}px "Luckiest Guy", sans-serif`;
      const y = t.y - (1.1 - t.vida) * 40;
      g.globalAlpha = Math.min(1, t.vida * 3); g.strokeText(t.texto, t.x, y); g.fillStyle = t.color; g.fillText(t.texto, t.x, y);
    }
    g.globalAlpha = 1;
  }
  const EFECTOS = {
    entra: e => { letrero('+' + e.puntos, '#3ccf5a'); suelta(10, 'billete'); },
    cuela: () => { fx.flash = { color: '226,69,47', t: 0.35 }; letrero(tr('¡SE HA COLADO!'), '#e2452f', 0.8); },
    rebota: e => { letrero('+' + e.puntos, '#ffd23f'); suelta(6, 'estrella'); },
    portazo: () => { fx.flash = { color: '226,69,47', t: 0.3 }; letrero(tr('¡PORTAZO!'), '#e2452f', 0.8); },
    cansado: () => letrero(tr('¡SE HARTA Y SE VA!'), '#ff8a1f', 0.7),
    noPatada: () => letrero(tr('¡A ESE NO!'), '#e2452f', 0.9),
    patada: e => {
      letrero('+' + e.puntos, '#ffd23f', 1.3);
      if (e.rescate) letrero(tr('¡A LA CALLE!'), '#3ccf5a', 1);
      else if (e.derribados.length) letrero(tr('¡PLENO x{n}!', { n: e.derribados.length + 1 }), '#ff8a1f', 1);
      else if (e.bonus) letrero(tr('¡PATADÓN!'), '#ff8a1f', 1);
      suelta(2 + e.derribados.length * 2, 'tarjeta');
    },
  };

  return {
    lienzo,
    ajusta,
    efecto(e) { if (EFECTOS[e.tipo]) EFECTOS[e.tipo](e); },
    // dice: { texto, donde } del bocadillo, o null
    pinta(dt, dice) {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      if (dice) bocadillo(dice.texto, dice.donde);
      particulas(dt); textos(dt);
      if (fx.flash && (fx.flash.t -= dt) > 0) { g.fillStyle = `rgba(${fx.flash.color},${fx.flash.t})`; g.fillRect(0, 0, W, H); }
    },
  };
};

;
// Puertas Giratorias · adaptador · ESCENA 3D: el vestíbulo en primera persona con three.js (core/js/vendor). Delante, la puerta
// giratoria de cuatro hojas de cristal en una cristalera con el cartel de la institución; detrás, la calle con sus edificios y la cola
// que se acerca. Cada visitante es un muñeco de muneco3d.js que se coloca y se pone en su postura según su estado en la partida; al
// pateado lo lanza una parábola y se agita como un trapo. La bota sale desde abajo de la cámara. Encima va la capa 2D (capa2d.js).
// Lee la partida (no la cambia) y recibe sus eventos por efecto(). Misma cara que tenía la escena 2D: ajusta, efecto, pinta y foto.
'use strict';
PG.creaEscena = (lienzo, capa) => {
  const T = THREE;
  const PERSONAS = new Map();
  for (const i of PG.INSTITUCIONES) for (const p of i.gente) PERSONAS.set(p.id, p);
  const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, preserveDrawingBuffer: true });
  const escena = new T.Scene(), camara = new T.PerspectiveCamera(55, 1, 0.1, 120);
  const fabrica = PG.creaFabricaMunecos(T), munecos = new Map();
  const fx = { giro: 0, bloqueo: 0, bota: 0, sacudida: 0 };
  const deco = PG.creaDecorado3d(T, escena);
  const bota = botaNueva();
  let instActual = null, perdido = false;
  // si el móvil se queda sin la tarjeta gráfica un momento (cambiar de app), se deja de pintar hasta que vuelve
  lienzo.addEventListener('webglcontextlost', ev => { ev.preventDefault(); perdido = true; });
  lienzo.addEventListener('webglcontextrestored', () => { perdido = false; instActual = null; });

  escena.add(new T.HemisphereLight('#fff4dc', '#6b5a48', 0.85));
  const sol = new T.DirectionalLight('#ffffff', 0.7); sol.position.set(4, 10, 6); escena.add(sol);
  escena.add(camara);

  function botaNueva() {
    const b = new T.Group(), m = new T.MeshLambertMaterial({ color: '#2a1d14' });
    const cana = new T.Mesh(new T.BoxGeometry(0.34, 0.7, 0.34), m); cana.position.set(0, 0.2, 0.1); b.add(cana);
    const pie = new T.Mesh(new T.BoxGeometry(0.38, 0.22, 0.7), m); pie.position.set(0, -0.2, -0.1); b.add(pie);
    const franja = new T.Mesh(new T.BoxGeometry(0.4, 0.06, 0.72), new T.MeshLambertMaterial({ color: '#ffd23f' })); franja.position.set(0, -0.1, -0.1); b.add(franja);
    b.visible = false; camara.add(b);
    return b;
  }
  function ajusta() {
    const W = lienzo.clientWidth || 360, H = lienzo.clientHeight || 640;
    render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); render.setSize(W, H, false);
    camara.aspect = W / H;
    camara.fov = W / H < 0.7 ? 62 : 50;   // en vertical, algo más abierta para que quepa la puerta
    camara.updateProjectionMatrix();
    capa.ajusta();
  }

  // ---- dónde está cada uno: z de la partida (0 el fondo de la calle, 1 la puerta) a metros del mundo (la puerta en z = 0)
  const mundoZ = z => -28 + 27 * z;
  // el portero, pegado a la puerta (Pepins, 16-12: antes se veía muy lejos)
  const CAMARA = { y: 1.7, z: 5.6, mira: 2.1 };
  const mundoX = (z, carril) => carril * 2.4 * (1 - Math.min(z, 1)) + carril * 0.15;
  const ANIMA = {
    anda: (v, t) => ({ z: mundoZ(v.z), pose: 'anda', tp: t }),
    espera: v => ({ z: mundoZ(v.z), pose: 'quieto', tp: v.t, extra: v.t > 1.4 }),
    entra: v => ({ z: mundoZ(1) + v.t * 3.2, pose: 'anda', tp: v.t, fuera: v.t > 1.3 }),
    cuela: v => ({ z: mundoZ(1) + v.t * 3.6, pose: 'anda', tp: v.t * 1.4, fuera: v.t > 1.2 }),
    rebota: v => ({ z: mundoZ(1) - 0.9 * Math.min(v.t / 0.2, 1) - Math.max(0, v.t - 0.9) * 2, rx: -0.5 * Math.sin(Math.min(v.t / 0.6, 1) * Math.PI), pose: v.t < 0.9 ? 'trapo' : 'anda', tp: v.t, extra: 0.5, ry: v.t > 0.9 ? Math.PI : 0 }),
    portazo: v => ({ z: mundoZ(1) - 0.6 * Math.min(v.t / 0.2, 1) - Math.max(0, v.t - 0.7) * 1.6, pose: v.t < 0.7 ? 'quieto' : 'anda', tp: v.t, ry: v.t > 0.7 ? Math.PI : 0 }),
    cansado: v => ({ z: mundoZ(v.z) - v.t * 1.6, pose: 'anda', tp: v.t, ry: Math.PI }),
    vuela: v => vuelo(v),
    cae: v => ({ z: mundoZ(v.z) - Math.min(v.t, 0.3) * 1.5, rx: -Math.min(v.t / 0.4, 1) * Math.PI / 2, pose: 'trapo', tp: v.t, extra: 0.7 }),
    fuera: v => ({ z: mundoZ(v.z) - v.t * 2, pose: 'anda', tp: v.t, ry: Math.PI, fuera: v.t > 0.5 }),
  };
  // la patada: sale hacia el fondo y hacia arriba, gira y, al caer, se queda tirado agitándose cada vez menos
  function vuelo(v) {
    const t = v.t, sube = 8 * t - 4.9 * t * t, enSuelo = sube < 0;
    return { z: mundoZ(v.z) - 6 * Math.min(t, 1.63), y: Math.max(0, sube), rx: enSuelo ? -Math.PI / 2 : -t * 7, rz: t * 2.5 * (v.id % 2 ? 1 : -1), pose: 'trapo', tp: t, extra: 1.3 };
  }
  function coloca(v, reloj) {
    let m = munecos.get(v.id);
    if (!m) {
      const p = PERSONAS.get(v.tipo);
      m = fabrica.crea(p, PG.coloresDe(v, p)); munecos.set(v.id, m); escena.add(m.raiz);
    }
    const a = ANIMA[v.estado](v, reloj);
    m.raiz.visible = !a.fuera;
    m.raiz.position.set(mundoX(v.z, v.carril), a.y || 0, a.z);
    m.raiz.rotation.set(a.rx || 0, a.ry || 0, a.rz || 0);
    fabrica.pose(m, a.pose, a.tp, a.extra);
    m.vivo = true;
  }
  function gente(partida, reloj) {
    for (const m of munecos.values()) m.vivo = false;
    for (const v of partida.estado.visitantes) coloca(v, reloj);
    for (const [id, m] of munecos) if (!m.vivo) { escena.remove(m.raiz); munecos.delete(id); }
  }
  // lo que dice el primero de la cola y dónde cae su cabeza en la pantalla
  function quienHabla(partida) {
    const v = partida.estado.visitantes.filter(x => (x.estado === 'anda' || x.estado === 'espera') && x.z > 0.42).sort((a, b) => b.z - a.z)[0];
    const m = v && munecos.get(v.id);
    if (!m) return null;
    const p = new T.Vector3(); m.partes.cabeza.getWorldPosition(p); p.y += 0.5; p.project(camara);
    return { texto: tr(PG.fraseDe(v, PERSONAS.get(v.tipo))), donde: { x: (p.x + 1) / 2 * lienzo.clientWidth, y: (1 - p.y) / 2 * lienzo.clientHeight } };
  }

  function animaBota(dt) {
    fx.bota = Math.max(0, fx.bota - dt);
    bota.visible = fx.bota > 0;
    if (!bota.visible) return;
    const k = Math.sin((1 - fx.bota / 0.35) * Math.PI);
    bota.position.set(0.1, -1.4 + k * 1.1, -1.2 - k * 1.2); bota.rotation.set(-0.3 - k * 0.6, 0, 0);
  }
  const EFECTOS = {
    entra: () => { fx.giro = 1.2; }, cuela: () => { fx.giro = 1.2; },
    rebota: () => { fx.bloqueo = 0.7; }, portazo: () => { fx.bloqueo = 0.7; },
    patada: () => { fx.bota = 0.35; fx.sacudida = 0.3; }, noPatada: () => { fx.bota = 0.2; },
  };

  return {
    ajusta,
    efecto(e) { if (EFECTOS[e.tipo]) EFECTOS[e.tipo](e); capa.efecto(e); },
    pinta(partida, reloj, dt) {
      if (perdido) return;
      if (instActual !== partida.fase) { instActual = partida.fase; deco.pinta(instActual); }
      fx.giro = Math.max(0, fx.giro - dt); fx.bloqueo = Math.max(0, fx.bloqueo - dt); fx.sacudida = Math.max(0, fx.sacudida - dt);
      deco.puerta(fx.giro > 0 ? dt * 3 : 0, fx.bloqueo > 0);
      const s = fx.sacudida * 0.25;
      camara.position.set((Math.random() - 0.5) * s, CAMARA.y + (Math.random() - 0.5) * s, CAMARA.z);
      camara.lookAt(0, CAMARA.mira, -10);
      gente(partida, reloj); animaBota(dt);
      render.render(escena, camara);
      capa.pinta(dt, quienHabla(partida));
    },
    // la foto de la mejor patada: la escena 3D con la capa 2D encima
    foto() {
      const c = document.createElement('canvas'); c.width = lienzo.width; c.height = lienzo.height;
      const g = c.getContext('2d'); g.drawImage(lienzo, 0, 0); g.drawImage(capa.lienzo, 0, 0, c.width, c.height);
      return c;
    },
  };
};

;
// Puertas Giratorias · adaptador · SONIDO: los efectos, hechos por código con el motor de core (tone y noise: sin archivos), uno por
// cada evento de la partida. Provisional hasta que lo haga Yoshi (tarea 881). Sin sonido de core (o sin permiso del navegador) calla.
'use strict';
PG.sonido = (() => {
  const puede = () => typeof tone === 'function' && typeof noise === 'function';
  const SONIDOS = {
    boton: () => tone(520, 620, 0.05, 'square', 0.08),
    entra: () => { noise(0.25, 0.08, 900, 'bandpass'); [880, 1175, 1568].forEach((f, i) => tone(f, f, 0.08, 'triangle', 0.14, 0.05 + i * 0.06)); },
    cuela: () => { [440, 349, 262].forEach((f, i) => tone(f, f * 0.95, 0.14, 'sawtooth', 0.13, i * 0.1)); },
    rebota: () => { tone(300, 900, 0.12, 'square', 0.14); noise(0.08, 0.18, 2400, 'bandpass'); },
    portazo: () => { noise(0.2, 0.3, 300); tone(160, 90, 0.2, 'sawtooth', 0.14); },
    cansado: () => tone(330, 220, 0.3, 'triangle', 0.12),
    noPatada: () => { tone(200, 180, 0.12, 'square', 0.14); tone(160, 150, 0.16, 'square', 0.14, 0.12); },
    patada: e => {
      noise(0.12, 0.4, 200); tone(140, 50, 0.22, 'sine', 0.35); tone(1200, 300, 0.4, 'triangle', 0.06, 0.05);
      e.derribados.forEach((_, i) => noise(0.1, 0.2, 500, 'lowpass', 0.18 + i * 0.07));   // los bolos cayendo
    },
    fase: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.16, 'square', 0.12, i * 0.1)); },
    fin: () => { [784, 659, 523, 392].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.15, i * 0.16)); },
  };
  return {
    toca(nombre, dato) {
      if (!puede() || !SONIDOS[nombre]) return;
      try { SONIDOS[nombre](dato); } catch (e) { console.error(e); }   // un sonido que falla nunca para el juego
    },
  };
})();

;
// Puertas Giratorias · adaptador · COMPARTIR: monta la imagen de la mejor patada (la foto del momento, recortada en vertical, con la
// portada de El Boletín del Portero, los puntos y «fansof.games» bien grande) y la comparte con el menú del móvil; si el navegador no
// sabe compartir archivos, la descarga. Cada imagen compartida es publicidad de fansof.games (tarea 881).
'use strict';
PG.compartir = (() => {
  const AN = 1080, AL = 1350;
  function texto(g, t, x, y, tam, color, fuente = '"Luckiest Guy", sans-serif') {
    g.font = `${tam}px ${fuente}`; g.textAlign = 'center'; g.lineWidth = tam / 6; g.strokeStyle = '#1b1420';
    g.strokeText(t, x, y); g.fillStyle = color; g.fillText(t, x, y);
  }
  // foto: el lienzo copiado en el momento de la patada; datos: { puntos, derribados, rango, colores (la frase de los colores pateados) }
  function imagen(foto, datos) {
    const c = document.createElement('canvas'); c.width = AN; c.height = AL;
    const g = c.getContext('2d');
    g.fillStyle = '#f3ead2'; g.fillRect(0, 0, AN, AL);
    texto(g, tr('EL BOLETÍN DEL PORTERO'), AN / 2, 110, 78, '#ffffff');
    const marco = { x: 60, y: 160, an: AN - 120, al: 760 };
    if (foto) {
      const k = Math.max(marco.an / foto.width, marco.al / foto.height), an = foto.width * k, al = foto.height * k;
      g.save(); g.beginPath(); g.rect(marco.x, marco.y, marco.an, marco.al); g.clip();
      g.drawImage(foto, marco.x + (marco.an - an) / 2, marco.y + (marco.al - al) * 0.35, an, al); g.restore();
    }
    g.lineWidth = 10; g.strokeStyle = '#1b1420'; g.strokeRect(marco.x, marco.y, marco.an, marco.al);
    texto(g, tr('¡MI MEJOR PATADA: {n} PUNTOS!', { n: datos.puntos }), AN / 2, 1000, 62, '#ffd23f');
    texto(g, tr('{n} jetas por los aires · {rango}', { n: datos.derribados + 1, rango: tr(datos.rango) }), AN / 2, 1070, 44, '#ffffff');
    if (datos.colores) texto(g, datos.colores, AN / 2, 1140, 38, '#ffd23f');
    g.fillStyle = '#e2452f'; g.fillRect(0, 1190, AN, 160);
    texto(g, tr('JUEGA EN FANSOF.GAMES'), AN / 2, 1295, 80, '#ffffff');
    return c;
  }
  // se prepara al enseñar el periódico: en Safari, compartir tiene que ir en el mismo toque, sin esperar a nada antes
  async function prepara(foto, datos, web) {
    const blob = await new Promise(r => imagen(foto, datos).toBlob(r, 'image/png'));
    const archivo = new File([blob], 'puertas-giratorias.png', { type: 'image/png' });
    const texto = tr('He mandado a {n} jetas por los aires en Puertas Giratorias. ¿Lo superas?', { n: datos.derribados + 1 }) + ' ' + web;
    return { blob, archivo, texto, web };
  }
  function descarga(blob) {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'puertas-giratorias.png' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  // listo: lo que devolvió prepara(). Se llama directamente desde el toque del botón.
  function comparte(listo) {
    if (!(navigator.canShare && navigator.canShare({ files: [listo.archivo] }))) return descarga(listo.blob);
    navigator.share({ files: [listo.archivo], text: listo.texto, url: listo.web }).catch(e => {
      if (e.name !== 'AbortError') descarga(listo.blob);   // cerrar el menú de compartir no es un fallo; cualquier otro error, se descarga
    });
  }
  return { imagen, prepara, comparte };
})();

;
// Puertas Giratorias · adaptador · PANTALLAS: la portada (cómo se juega con dibujos, no con texto: la gente no lee), el marcador de
// la partida (puntos, combo, prestigio, la norma de la institución y el tiempo que le queda), el cartel de cada institución nueva y la
// portada del periódico del final (El Boletín del Portero) con jugar otra, compartir la mejor patada y el enlace a fansof.games.
'use strict';
PG.creaPantallas = ({ raiz, web }) => {
  const $ = s => raiz.querySelector(s);
  const hud = $('#pg-hud'), menu = $('#pg-menu'), cartel = $('#pg-cartel');
  const crea = (etiqueta, props = {}, ...hijos) => { const n = Object.assign(document.createElement(etiqueta), props); n.append(...hijos); return n; };
  const boton = (texto, clase, accion) => {
    const b = crea('button', { type: 'button', className: 'pg-boton ' + clase, textContent: texto });
    b.addEventListener('click', () => { PG.sonido.toca('boton'); accion(); });
    return b;
  };
  const enlaceWeb = () => crea('a', { className: 'pg-boton pg-rojo', href: web, target: '_blank', rel: 'noopener', textContent: tr('MÁS JUEGOS EN FANSOF.GAMES') });
  // un ejemplo dibujado: el papel verde pasa, el jeta se lleva la patada
  const ejemplo = (clase, icono, texto) => crea('div', { className: 'pg-ejemplo ' + clase }, crea('i', { className: icono }), crea('b', { textContent: texto }));

  function inicio(record, empieza) {
    hud.hidden = true; cartel.hidden = true; menu.hidden = false;
    menu.replaceChildren(
      crea('h1', { className: 'pg-titulo' }, crea('span', { textContent: tr('PUERTAS') }), crea('span', { textContent: tr('GIRATORIAS') })),
      crea('p', { className: 'pg-sub', textContent: tr('El Gran Relevo') }),
      crea('div', { className: 'pg-ejemplos' },
        ejemplo('pg-verde', 'pg-papel', tr('ABRIR')),
        ejemplo('pg-rojo', 'pg-bota', tr('PATADA')),
        ejemplo('pg-amarillo', 'pg-barra', tr('BLOQUEAR'))),
      record ? crea('p', { className: 'pg-record', textContent: tr('Récord: {n}', { n: record }) }) : '',
      boton(tr('JUGAR'), 'pg-verde pg-grande', empieza),
      enlaceWeb());
  }

  const fija = (sel, texto) => { const n = $(sel); if (n.textContent !== texto) n.textContent = texto; };
  function empiezaHud(partida) { menu.hidden = true; hud.hidden = false; norma(partida); }
  function norma(partida) { fija('#pg-norma', tr(partida.fase.norma)); }
  function pintaHud(partida, R, pista) {
    const s = partida.estado;
    fija('#pg-puntos', String(s.puntos)); fija('#pg-multiplo', 'x' + partida.multiplo);
    $('#pg-prestigio-barra').style.width = (s.prestigio / R.prestigio.maximo * 100).toFixed(1) + '%';
    $('#pg-prestigio').classList.toggle('pg-peligro', s.prestigio < 30);
    $('#pg-tiempo-barra').style.width = ((1 - s.tiempoFase / R.duracionFase) * 100).toFixed(1) + '%';
    for (const b of hud.querySelectorAll('[data-accion]')) b.classList.toggle('pg-pista', b.dataset.accion === pista);
  }
  function anunciaFase(partida, idx) {
    const inst = partida.fase;
    norma(partida);
    cartel.replaceChildren(
      crea('span', { className: 'pg-cartel-num', textContent: tr('INSTITUCIÓN {n} DE {total}', { n: idx + 1, total: PG.INSTITUCIONES.length }) }),
      crea('b', { textContent: tr(inst.nombre) }),
      crea('em', { textContent: tr(inst.lema) }),
      crea('p', {}, crea('i', { className: 'pg-papel' }), crea('span', { textContent: tr(inst.norma) })));
    cartel.hidden = false;
    clearTimeout(anunciaFase.t); anunciaFase.t = setTimeout(() => { cartel.hidden = true; }, 2600);
  }

  // una barrita por color de traje, tan alta como las patadas que se ha llevado
  function barrasColores(colores) {
    const max = Math.max(1, ...colores);
    return crea('div', { className: 'pg-barras' }, ...colores.map((n, i) => {
      const b = crea('i', { title: tr(PG.NOMBRES_TRAJE[i]) + ': ' + n });
      b.style.height = (8 + 52 * n / max) + 'px'; b.style.background = PG.TRAJES[i];
      return b;
    }));
  }

  // resumen: { puntos, motivo, record, nuevoRecord, stats, mejorPatada, foto }
  function fin(resumen, acciones) {
    hud.hidden = true; cartel.hidden = true; menu.hidden = false;
    const rango = PG.rangoDe(resumen.puntos).nombre, st = resumen.stats;
    const foto = resumen.foto ? Object.assign(resumen.foto, { className: 'pg-foto' }) : '';
    menu.replaceChildren(
      crea('div', { className: 'pg-periodico' },
        crea('p', { className: 'pg-cabecera', textContent: tr('EL BOLETÍN DEL PORTERO') }),
        crea('h2', { textContent: tr(PG.TITULARES[resumen.motivo]) }),
        foto,
        crea('p', { className: 'pg-rango', textContent: tr(rango) }),
        crea('p', { className: 'pg-puntos', textContent: tr('{n} puntos', { n: resumen.puntos }) + (resumen.nuevoRecord ? ' · ' + tr('¡RÉCORD!') : '') }),
        crea('p', { className: 'pg-stats', textContent: tr('Patadas: {p} · Por los aires: {d} · Rebotes: {r} · Colados: {c}', { p: st.patadas, d: st.patadas + st.derribados, r: st.rebotan, c: st.colados }) }),
        barrasColores(st.colores),
        crea('p', { className: 'pg-colores', textContent: PG.fraseColores(st.colores) })),
      boton(tr('JUGAR OTRA'), 'pg-verde pg-grande', acciones.otra),
      resumen.mejorPatada ? boton(tr('COMPARTIR MI MEJOR PATADA'), 'pg-amarillo', acciones.compartir) : '',
      enlaceWeb());
  }

  return { inicio, empiezaHud, pintaHud, anunciaFase, fin };
};

;
// Puertas Giratorias · adaptador · JUEGO: el bucle de la partida. Crea la partida, la hace avanzar con el reloj de la pantalla,
// escucha los mandos (los tres botones, y en el ordenador A o ←, D o → y espacio o W), reparte cada evento a la escena, al sonido y
// al marcador, saca la foto de la mejor patada un momento después del golpe (con el pateado ya en el aire) y, al acabar, guarda el
// récord y enseña el periódico.
'use strict';
PG.creaJuego = ({ raiz, escena, pantallas, almacen, reglas }) => {
  const TECLAS = { a: 'abrir', arrowleft: 'abrir', d: 'bloquear', arrowright: 'bloquear', ' ': 'patada', w: 'patada', arrowup: 'patada' };
  let partida = null, anterior = 0, reloj = 0, mejorFoto = null, fotoPendiente = 0, datos = almacen.carga();

  // en la primera partida, el botón que toca se ilumina durante la primera institución (enseñar jugando, sin texto)
  function pista() {
    if (datos.partidas > 0 || partida.estado.faseIdx > 0) return null;
    const v = partida.estado.visitantes.filter(x => x.estado === 'espera' || (x.estado === 'anda' && x.z >= reglas.zDecision)).sort((a, b) => b.z - a.z)[0];
    return v ? (v.jeta ? 'patada' : 'abrir') : null;
  }
  function reparte(eventos) {
    for (const e of eventos) {
      escena.efecto(e); PG.sonido.toca(e.tipo, e);
      if (e.tipo === 'fase') pantallas.anunciaFase(partida, e.fase);
      if (e.tipo === 'patada' && e.mejor) fotoPendiente = 0.45;   // la foto, con la bota ya bajada y el pateado en el aire
      if (e.tipo === 'fin') setTimeout(acaba, 900);
    }
  }
  function actua(nombre) { if (partida && !partida.estado.terminada) reparte(partida.accion(nombre)); }

  function fotograma(ahora) {
    if (!partida) return;
    const dt = Math.min(0.05, (ahora - anterior) / 1000 || 0);
    anterior = ahora; reloj += dt;
    reparte(partida.paso(dt));
    escena.pinta(partida, reloj, dt);
    if (fotoPendiente > 0 && (fotoPendiente -= dt) <= 0) mejorFoto = escena.foto();
    pantallas.pintaHud(partida, reglas, pista());
    requestAnimationFrame(fotograma);
  }
  function empieza() {
    partida = PG.creaPartida({ reglas, instituciones: PG.INSTITUCIONES, azar: Math.random });
    mejorFoto = null; fotoPendiente = 0; reloj = 0; anterior = performance.now();
    pantallas.empiezaHud(partida); escena.ajusta(); pantallas.anunciaFase(partida, 0);
    requestAnimationFrame(fotograma);
  }
  function acaba() {
    const s = partida.estado, nuevoRecord = s.puntos > (datos.record || 0);
    datos = { record: Math.max(s.puntos, datos.record || 0), partidas: (datos.partidas || 0) + 1 };
    almacen.guarda(datos);
    const resumen = { puntos: s.puntos, motivo: s.motivo, nuevoRecord, stats: s.stats, mejorPatada: s.mejorPatada, foto: mejorFoto };
    partida = null;
    const listo = s.mejorPatada ? PG.compartir.prepara(mejorFoto, { puntos: s.mejorPatada.puntos, derribados: s.mejorPatada.derribados, rango: PG.rangoDe(s.puntos).nombre, colores: PG.fraseColores(s.stats.colores) }, AJUSTES.web) : null;
    let preparado = null;
    if (listo) listo.then(p => { preparado = p; });
    pantallas.fin(resumen, { otra: empieza, compartir: () => { if (preparado) PG.compartir.comparte(preparado); } });
  }

  for (const b of raiz.querySelectorAll('[data-accion]')) b.addEventListener('pointerdown', ev => { ev.preventDefault(); actua(b.dataset.accion); });
  window.addEventListener('keydown', ev => { const a = TECLAS[ev.key.toLowerCase()]; if (a && partida) { ev.preventDefault(); actua(a); } });
  window.addEventListener('resize', () => escena.ajusta());

  return {
    inicio() { pantallas.inicio(datos.record, empieza); },
    get enPartida() { return !!partida; },
    get partida() { return partida; },
  };
};

;
// Puertas Giratorias · PRINCIPAL: la composición. Crea la escena, las pantallas, el almacén del récord y el bucle de la partida, y
// enseña la portada. Es el único archivo que conoce todas las piezas. Prototipo solo para la alfa (tarea 881): fuera de la alfa y del
// modo desarrollo no arranca y enseña un aviso.
'use strict';
PG.abierto = () => !!(NUCLEO.alfa || NUCLEO.desarrollo);

PG.quitaCarga = () => {
  const carga = document.getElementById('pg-carga');
  if (carga) carga.remove();
  NUCLEO.listo();   // la splash de core espera a esto para irse
};

PG.hay3d = () => {
  try { return !!document.createElement('canvas').getContext('webgl'); } catch (e) { return false; }   // algunos navegadores lanzan en vez de devolver null
};

PG.arranca = () => {
  const raiz = document.getElementById('pg-escenario');
  if (!PG.abierto()) {   // la release: el prototipo no se enseña todavía
    raiz.querySelector('#pg-menu').replaceChildren(Object.assign(document.createElement('p'), { className: 'pg-sub', textContent: tr('Este prototipo está en obras. Vuelve pronto.') }));
    return PG.quitaCarga();
  }
  if (!PG.hay3d()) {   // sin WebGL no hay escena: se dice claro y no se queda colgada la pantalla de carga
    raiz.querySelector('#pg-menu').replaceChildren(Object.assign(document.createElement('p'), { className: 'pg-sub', textContent: tr('Tu navegador no puede enseñar gráficos 3D. Prueba con otro navegador.') }));
    return PG.quitaCarga();
  }
  const juego = PG.creaJuego({
    raiz,
    escena: PG.creaEscena(raiz.querySelector('#pg-lienzo'), PG.creaCapa2d(raiz.querySelector('#pg-capa'))),
    pantallas: PG.creaPantallas({ raiz, web: AJUSTES.web }),
    almacen: PG.creaAlmacenLocal(AJUSTES.guardado, localStorage),
    reglas: AJUSTES.reglas,
  });
  window.enPartida = () => juego.enPartida;   // core pregunta con este nombre si se está jugando
  if (NUCLEO.desarrollo) PG.dev = { get partida() { return juego.partida; } };   // solo en local: para que las pruebas lean la partida
  juego.inicio();
  PG.quitaCarga();
};
PG.arranca();
