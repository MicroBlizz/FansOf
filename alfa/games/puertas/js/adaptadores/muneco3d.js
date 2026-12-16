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
