// Fans of Squish · adaptador · LIENZO: el tamaño de la pantalla, lo que se pinta en cada cuadro (suelo, 3D y lo de encima) y el bucle.
'use strict';
SQ.creaLienzo = ({ escena, fondo, retratos, madriguera }) => {
  const { $, E, W, H, dibujo } = SQ, cs = $('suelo').getContext('2d'), ca = $('aire').getContext('2d');
  let casilla = 60, dpr = 1, enCasa = false, cargando = true;
  const nitidez = { casa: 2.2, tablero: 2.2 };   // cada uno la suya: que el inicio vaya justo no deja borrosos los puzles
  // en el inicio, el 3D mira solo a la cocina; en lo demás, al tablero entero
  function enfoca() {
    if (enCasa) madriguera.mide(casilla, Math.min(dpr, nitidez.casa)); else escena.mide(Math.round(W * casilla), Math.round(H * casilla), Math.min(dpr, nitidez.tablero));
  }
  function mide() {
    casilla = Math.min(innerWidth / W, innerHeight / H); dpr = Math.min(devicePixelRatio || 1, 2.6);
    const ancho = W * casilla, alto = H * casilla, caja = $('caja');
    caja.style.width = ancho + 'px'; caja.style.height = alto + 'px'; caja.style.setProperty('--u', casilla + 'px');
    enfoca();
    for (const c of [$('suelo'), $('aire')]) { c.width = Math.round(ancho * dpr); c.height = Math.round(alto * dpr); }
  }
  function bocadillo(a) {
    if (a.boca <= 0.02) return;
    const [cx, cy] = a.b.donde(), izq = cx > 3.4, fiesta = E.escena === 'fiesta', lejos = fiesta ? 1.6 : 1.35;
    dibujo.bocadillo(ca, SQ.entre(cx + (izq ? -lejos : lejos), 0.95, W - 0.95), fiesta ? Math.max(2.45, cy - 0.2) : Math.max(1, cy - 1.15), a.boca * 1.05, SQ.especie(a.k), retratos, izq);
  }
  // la mano enseña un movimiento bueno, sin texto: al empezar el primer puzle y, en los cuatro primeros, si te quedas parado
  const tocaGuia = () => E.escena === 'juego' && !E.suj && !E.reto && SQ.libre() && ((E.n === 0 && !E.mano.visto && E.mano.t > 0.7) || (E.n < 4 && E.mano.quieto > 8));
  function guia() {
    const { mano } = E, puestos = SQ.puestos(), sello = JSON.stringify(puestos);
    if (mano.sello !== sello) { mano.sello = sello; mano.q = SQ.pista(E.puzle, puestos); }
    if (!mano.q) return;
    const a = E.A.find(b => b.k === mano.q.k), d = SQ.sitio(a, mano.q.sitio), t = (mano.t % 2.6) / 2.6;
    const k = t < 0.25 ? 0 : t > 0.78 ? 1 : (1 - Math.cos((t - 0.25) / 0.53 * Math.PI)) / 2;
    ca.globalAlpha = Math.min(1, t / 0.08, (1 - t) / 0.08);
    dibujo.mano(ca, SQ.mezcla(a.x, d[0], k) - a.w / 2 + 0.55, SQ.mezcla(a.y, d[1], k) + a.h / 2 - 0.15, t > 0.16 && t < 0.84);
    ca.globalAlpha = 1;
    if (k > 0.75) for (const [r, c] of SQ.celdas(a.k, mano.q.sitio)) escena.enciende(r, c, 0.7);
  }
  function pinta(dt) {
    if (E.escena === 'foto') return;
    if (enCasa !== (E.escena === 'inicio')) { enCasa = !enCasa; cuadros = suma = 0; enfoca(); if (enCasa) madriguera.entra(); }
    if (enCasa) { madriguera.pinta(E, dt); return; }
    const e = casilla * dpr;
    cs.setTransform(e, 0, 0, e, 0, 0);
    if (E.tun && E.tun.fase) dibujo.tunel(cs, W, H, E.tun.y, E.tun.tapon); else cs.drawImage(fondo, 0, 0, W, H);
    for (const a of E.A) a.pintaCara();
    escena.pinta();
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, $('aire').width, $('aire').height); ca.setTransform(e, 0, 0, e, 0, 0);
    for (const a of E.A) dibujo.sobreUno(ca, a, E.tau);
    dibujo.vuelan(ca, E); E.A.forEach(bocadillo);
    if (E.escena === 'fiesta') dibujo.confeti(ca, E.papel, dt, H);
    if (tocaGuia()) guia();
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
