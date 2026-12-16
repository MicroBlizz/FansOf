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
