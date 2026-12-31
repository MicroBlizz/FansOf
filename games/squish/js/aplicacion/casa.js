// Fans of Squish · aplicación · CASA: los animales que hay en la cocina del inicio. Cada vez que se entra son otros (dominio/visita.js) y hacen
// otra trastada (trastadas.js). Se les puede tocar y acariciar.
'use strict';
(() => {
  let visita = [];
  // de casillas de la pantalla de inicio a casillas del mundo 3D, y al revés
  const [vx, vy, vw, vh] = SQ.INICIO.ventana, cx = vx + vw / 2, cy = vy + vh / 2, K = SQ.INICIO.tamano;
  SQ.enLaCasa = (x, y) => [SQ.W / 2 + (x - cx) / K, SQ.H / 2 + (y - cy) / K];
  SQ.ventanaCasa = () => [...SQ.enLaCasa(vx, vy), vw / K, vh / K];

  SQ.abreCasa = () => {
    const { E } = SQ, { azar } = SQ.puertos;
    const { huerto } = SQ.puertos, conHuerto = SQ.abierta(1) && huerto.listo;
    visita = SQ.visita({ ...SQ.INICIO, maximo: SQ.INICIO.maximo + (conHuerto ? 1 : 0), sitios: SQ.INICIO.sitios.filter(q => !q.sala || conHuerto) }, visita, azar);
    Object.assign(E, { part: [], bums: [], tiros: [], humos: [], lio: null, tun: null, cola: [] });
    Object.assign(E, { huerto: false, topo: null, z: 1, x0: 0, x1: SQ.W });
    E.tab.oculto = true; E.tiembla = 0;
    SQ.puertos.escena.tiembla(0);   // si se sale en pleno temblor, la cámara vuelve a su sitio
    for (const q of E.charcos) { q.t = 9; q.a = null; }
    for (const a of E.todos) a.b.ve(false);
    E.A = visita.map(({ k, x, y, trastada }) => {
      const a = E.todos.find(b => b.k === k);
      a.gesto();
      a.en = SQ.enLaCasa(x, y); SQ.ponGiro(a, 0); a.reset();
      a.casa = { x: a.en[0], y: a.en[1], t: azar() * 1.2, antes: 0, trastada, despierto: 0, toque: 9 };
      return a;
    });
  };
  function vive(a, dt) {
    const c = a.casa;
    SQ.siente(a, dt);
    a.limpio(); a.sueno = 0;
    c.despierto = Math.max(0, c.despierto - dt); c.toque += dt;
    c.antes = c.t;
    if (!SQ.E.suj || SQ.E.suj.a !== a) c.t += dt;   // mientras se le acaricia, espera
    SQ.TRASTADAS[c.trastada](a, c, dt);
    if (c.toque < 1) a.sy *= 1 - 0.34 * Math.exp(-c.toque * 5) * Math.cos(c.toque * 22);   // el apretón
    SQ.mueveCuerpo(a, dt);
  }
  SQ.sigueCasa = dt => {
    const { E } = SQ, { escena, voz } = SQ.puertos;
    for (const a of E.A) vive(a, dt);
    voz.ronronea(E.suj ? E.suj.a.mimo : 0, E.suj ? E.suj.a.d : '');
    SQ.mueveEfectos(dt);
    escena.charcos(E.charcos); escena.agujero(null); escena.anima(dt, E.tab);
  };
  // devuelve true si había alguien debajo del dedo
  SQ.tocaCasa = (x, y, id) => {
    const { E } = SQ, { voz, ahora } = SQ.puertos, a = E.suj ? null : SQ.encima(x, y);
    if (!a || a.s < 0.5) return false;
    E.suj = { a, id, x, y, t: ahora(), modo: 'mimo', roce: 0, habla: 0.6 };
    a.b.golpe(x, y, 2.6); a.casa.toque = 0; a.casa.despierto = 5; a.contento = 0.9; a.mimo = 0.8;
    voz.habla(a.k, 'mimo'); SQ.corazones(a, 3);
    return true;
  };
  SQ.rozaCasa = (x, y) => { const s = SQ.E.suj; s.roce += Math.hypot(x - s.x, y - s.y); s.x = x; s.y = y; };
  SQ.dejaCasa = () => { SQ.E.suj = null; };
})();
