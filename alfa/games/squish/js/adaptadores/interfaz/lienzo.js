// Fans of Squish · adaptador · LIENZO: el tamaño de la pantalla, lo que se pinta en cada cuadro (suelo, 3D y lo de encima) y el bucle.
'use strict';
SQ.creaLienzo = ({ escena, fondos, retratos, madriguera }) => {
  const { $, E, W, H, dibujo } = SQ, cs = $('suelo').getContext('2d'), ca = $('aire').getContext('2d');
  const luces = {};   // a oscuras: lo que alumbra ahora cada uno
  const JUSTO = 11.2;   // con menos casillas de alto, los que esperan no caben: el tablero encoge y el suelo llena los lados
  let casilla = 60, lado = 0, medido = H, dpr = 1, enCasa = false, cargando = true;
  const nitidez = { casa: 2.2, tablero: 2.2 };   // cada uno la suya: que el inicio vaya justo no deja borrosos los puzles
  // en el inicio, el 3D mira solo a la cocina; en lo demás, al tablero entero
  function enfoca() {
    if (enCasa) madriguera.mide(casilla, Math.min(dpr, nitidez.casa)); else escena.mide(Math.round(W * casilla), Math.round(H * casilla), Math.min(dpr, nitidez.tablero));
  }
  function mide() {
    // en un móvil no quedan franjas a los lados: el inicio se recorre con el dedo; al tablero se le recorta el suelo de abajo o, si hay muchos
    // animales esperando (SQ.altoPara), se queda más pequeño y el suelo llena los lados
    const movil = innerWidth < innerHeight * 0.75;
    E.cabe = movil ? SQ.entre(innerHeight * W / innerWidth, JUSTO, H) : H;
    E.alto = medido = E.base ? SQ.altoPara(E.base, E.cabe) : E.cabe;
    casilla = enCasa && movil ? innerWidth / W : Math.min(innerWidth / W, innerHeight / E.alto); dpr = Math.min(devicePixelRatio || 1, 2.6);
    const ancho = W * casilla, alto = movil ? innerHeight : Math.min(H * casilla, innerHeight), entero = Math.max(H * casilla, alto), caja = $('caja');
    caja.style.width = ancho + 'px'; caja.style.height = alto + 'px'; caja.style.setProperty('--u', casilla + 'px'); caja.style.setProperty('--sube', Math.max(0, H - alto / casilla));
    enfoca();
    lado = movil ? (innerWidth - ancho) / 2 : 0;
    for (const c of [$('suelo'), $('aire')]) {
      c.width = Math.round((ancho + lado * 2) * dpr); c.height = Math.round(entero * dpr);
      Object.assign(c.style, { left: -lado + 'px', width: ancho + lado * 2 + 'px', height: entero + 'px' });
    }
    $('gl').style.height = H * casilla + 'px';
  }
  function bocadillo(a) {
    if (a.boca <= 0.02) return;
    const [cx, cy] = a.b.donde(), izq = cx > 3.4, fiesta = E.escena === 'fiesta', lejos = fiesta ? 1.6 : 1.35;
    dibujo.bocadillo(ca, SQ.entre(cx + (izq ? -lejos : lejos), E.x0 + 0.95, E.x1 - 0.95), fiesta ? Math.max(2.45, cy - 0.2) : Math.max(1, cy - 1.15), a.boca * 1.05, a.dice, retratos, izq);
  }
  // la mano enseña un movimiento bueno, sin texto: al empezar el primer puzle y, en los cuatro primeros, si te quedas parado
  const tocaGuia = () => E.escena === 'juego' && !E.suj && !E.reto && SQ.libre() && ((E.n === 0 && !E.mano.visto && E.mano.t > 0.7) || (E.n >= 0 && E.n < 4 && E.mano.quieto > 8));
  function guia() {
    const { mano } = E, puestos = SQ.puestos(), sello = JSON.stringify(puestos);
    if (mano.sello !== sello) { mano.sello = sello; mano.q = SQ.pista(E.puzle, puestos); }
    if (!mano.q) return;
    const a = E.A.find(b => b.k === mano.q.k), d = SQ.sitio(a, mano.q.sitio), t = (mano.t % 2.6) / 2.6;
    const k = t < 0.25 ? 0 : t > 0.78 ? 1 : (1 - Math.cos((t - 0.25) / 0.53 * Math.PI)) / 2;
    ca.globalAlpha = Math.min(1, t / 0.08, (1 - t) / 0.08);
    dibujo.mano(ca, SQ.mezcla(a.x, d[0], k) + (0.55 - a.w / 2) * a.talla, SQ.mezcla(a.y, d[1], k) + (a.h / 2 - 0.15) * a.talla, t > 0.16 && t < 0.84);
    ca.globalAlpha = 1;
    if (k > 0.75) for (const [r, c] of SQ.celdas(a.k, mano.q.sitio)) escena.enciende(r, c, 0.7);
  }
  // en el huerto: un toque para girar, o un tirón a la zanahoria
  function senala({ a, brote }) {
    const t = (E.mano.t % 1.5) / 1.5, [x, y] = brote ? [E.OX + brote[1] + 0.5, E.OY + brote[0] + 0.45 - (t > 0.45 ? Math.min(1, (t - 0.45) * 4) * 0.6 : 0)] : [a.x, a.y];
    ca.globalAlpha = Math.min(1, t / 0.1, (1 - t) / 0.1);
    dibujo.mano(ca, x + 0.1, y + (brote ? 0.1 : 0.35), brote ? t > 0.3 : t > 0.35 && t < 0.6);
    ca.globalAlpha = 1;
  }
  // el suelo de detrás: la habitación o, durante el viaje, el túnel
  function fondo() {
    const u = E.tun && E.tun.fase ? E.tun : null, sobra = lado / casilla, alto = Math.max(H, innerHeight / casilla);
    if (!u) { cs.drawImage(E.huerto ? fondos.huerto : fondos.cocina, -sobra, 0, W + sobra * 2, alto); return; }
    cs.fillStyle = u.espiral ? '#1c0a06' : '#4a2416'; cs.fillRect(-sobra, 0, W + sobra * 2, alto);
    if (!u.espiral) dibujo.tunel(cs, W, H, u.y, u.tapon);
  }
  // la mano que enseña: la de cada cosa nueva o la guía del principio
  function mano() {
    const aqui = SQ.senala();
    if (aqui) senala(aqui); else if (tocaGuia()) guia();
  }
  // lo que tapa la pantalla al cambiar de puzle
  function telon(bombilla) {
    const { tun: u } = E, espiral = !!u && u.espiral;
    if (espiral && u.fase) dibujo.espiral(ca, u, E.topo, bombilla);
    dibujo.iris(ca, espiral ? u.iris : E.iris, W, H);
  }
  function pinta(dt) {
    if (E.escena === 'foto') return;
    if (enCasa !== (E.escena === 'inicio')) { enCasa = !enCasa; cuadros = suma = 0; mide(); if (enCasa) { madriguera.entra(); escena.pintaHuerto(E, dt); } }   // el topo no sale en el inicio
    if (E.alto !== medido) mide();   // otro puzle, con más o menos animales esperando
    SQ.reencuadra();
    if (enCasa) { escena.aleja(1); madriguera.pinta(E, dt); return; }
    const e = casilla * dpr;
    cs.setTransform(e, 0, 0, e, lado * dpr, 0);
    fondo();
    for (const a of E.A) a.pintaCara();
    escena.aleja(E.z);
    const bombilla = escena.pintaHuerto(E, dt);
    escena.estrellas.pinta(dt, E.tau, E.z, 1.85);
    escena.pinta();
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, $('aire').width, $('aire').height); ca.setTransform(e / E.z, 0, 0, e / E.z, -E.x0 * e / E.z + lado * dpr, 0);
    if (E.puzle.oscuro && !E.tun) dibujo.oscuro(ca, E, luces);
    escena.tierra.pinta(ca, dt);
    for (const a of E.A) dibujo.sobreUno(ca, a, E.tau);
    dibujo.vuelan(ca, E); E.A.forEach(bocadillo);
    if (E.escena === 'fiesta') { ca.setTransform(e, 0, 0, e, lado * dpr, 0); dibujo.confeti(ca, E.papel, dt, H); }
    mano();
    ca.setTransform(e, 0, 0, e, lado * dpr, 0);
    telon(bombilla);
  }
  // si el móvil va justo, baja un poco la nitidez del 3D en vez de ir a tirones
  let cuadros = 0, suma = 0, antes = performance.now();
  function afloja(ms) {
    const cual = enCasa ? 'casa' : 'tablero';
    if (ms > 200 || (enCasa && cargando)) return;   // mientras llegan las posturas va a tirones por eso, no por el móvil
    suma += ms;
    if (++cuadros < 90) return;
    const media = suma / cuadros;
    cuadros = suma = 0;
    if (media <= 23 || nitidez[cual] <= 1.1) return;
    nitidez[cual] = Math.max(1.1, Math.min(nitidez[cual], dpr) * 0.8);
    enfoca();
  }
  function bucle(ahora) {
    const dt = Math.min(0.04, (ahora - antes) / 1000);
    afloja(ahora - antes);
    antes = ahora;
    if (dt > 0) { SQ.mueve(dt); pinta(dt); }
    requestAnimationFrame(bucle);
  }
  addEventListener('resize', mide);
  mide();
  return { pinta, cargado() { cargando = false; }, arranca: () => requestAnimationFrame(bucle) };
};
