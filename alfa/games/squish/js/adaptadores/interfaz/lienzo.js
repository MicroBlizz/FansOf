// Fans of Squish · adaptador · LIENZO: el tamaño de la pantalla, lo que se pinta en cada cuadro (suelo, 3D y lo de encima) y el bucle.
'use strict';
SQ.creaLienzo = ({ escena, fondo, retratos }) => {
  const { $, E, W, H, dibujo } = SQ, cs = $('suelo').getContext('2d'), ca = $('aire').getContext('2d');
  let casilla = 60, dpr = 1, nitidez = 2.2;
  function mide() {
    casilla = Math.min(innerWidth / W, innerHeight / H); dpr = Math.min(devicePixelRatio || 1, 2.6);
    const ancho = W * casilla, alto = H * casilla, caja = $('caja');
    caja.style.width = ancho + 'px'; caja.style.height = alto + 'px'; caja.style.setProperty('--u', casilla + 'px');
    escena.mide(Math.round(ancho), Math.round(alto), Math.min(dpr, nitidez));
    for (const c of [$('suelo'), $('aire')]) { c.width = Math.round(ancho * dpr); c.height = Math.round(alto * dpr); }
  }
  function sobreUno(a) {
    const [x, y] = a.b.donde(), t = E.tau;
    if (a.sueno && !a.mimo) dibujo.zetas(ca, x, y, t + a.fila);
    if (a.estrellas) dibujo.mareo(ca, x, y - 0.55, t);
    if (a.chorros) for (const s of [-1, 1]) dibujo.chorro(ca, x + s * 0.20, y - 0.02, s, t + a.fila);
    if (a.nube > 0.03) dibujo.nube(ca, SQ.entre(x + 0.80, 0.75, W - 0.75), Math.max(0.8, y - 1.22), a.nube * (1.05 + Math.sin(t * 7) * 0.03), t);
  }
  function bocadillo(a) {
    if (a.boca <= 0.02) return;
    const [cx, cy] = a.b.donde(), izq = cx > 3.4, fiesta = E.escena === 'fiesta', lejos = fiesta ? 1.6 : 1.35;
    dibujo.bocadillo(ca, SQ.entre(cx + (izq ? -lejos : lejos), 0.95, W - 0.95), fiesta ? Math.max(2.45, cy - 0.2) : Math.max(1, cy - 1.15), a.boca * 1.05, SQ.especie(a.k), retratos, izq);
  }
  function vuelan() {
    for (const q of E.tiros) if (q.t > 0) { const k = q.t / q.d; dibujo.basura(ca, SQ.mezcla(q.x0, q.x1, k), SQ.mezcla(q.y0, q.y1, k) - Math.sin(k * Math.PI) * 1.1, k * 9, q.tipo); }
    for (const q of E.humos) dibujo.humo(ca, q.x, q.y, q.t / 0.9);
    for (const q of E.bums) dibujo.bum(ca, q.x, q.y, q.t);
    for (const p of E.part) if (p.t > 0) dibujo.corazon(ca, p.x + Math.sin(p.t * 4 + p.f) * 0.14, p.y - p.t * p.v, p.k * Math.min(1, p.t * 8), Math.max(0, 1 - p.t / 1.3));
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
    if (E.escena === 'inicio' || E.escena === 'foto') return;
    const e = casilla * dpr;
    cs.setTransform(e, 0, 0, e, 0, 0);
    if (E.tun && E.tun.fase) dibujo.tunel(cs, W, H, E.tun.y, E.tun.tapon); else cs.drawImage(fondo, 0, 0, W, H);
    for (const a of E.A) a.pintaCara();
    escena.pinta();
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, $('aire').width, $('aire').height); ca.setTransform(e, 0, 0, e, 0, 0);
    E.A.forEach(sobreUno); vuelan(); E.A.forEach(bocadillo);
    if (E.escena === 'fiesta') dibujo.confeti(ca, E.papel, dt, H);
    if (tocaGuia()) guia();
  }
  // si el móvil va justo, baja un poco la nitidez del 3D en vez de ir a tirones
  let cuadros = 0, suma = 0, antes = performance.now();
  function afloja(ms) {
    if (ms > 200) return;
    suma += ms;
    if (++cuadros < 90) return;
    const media = suma / cuadros;
    cuadros = suma = 0;
    if (media <= 23 || nitidez <= 1.1) return;
    nitidez = Math.max(1.1, Math.min(nitidez, dpr) * 0.8);
    escena.mide(Math.round(W * casilla), Math.round(H * casilla), Math.min(dpr, nitidez));
  }
  function bucle(ahora) {
    const dt = Math.min(0.04, (ahora - antes) / 1000);
    if (E.escena !== 'inicio') afloja(ahora - antes);
    antes = ahora;
    if (dt > 0) { SQ.mueve(dt); pinta(dt); }
    requestAnimationFrame(bucle);
  }
  addEventListener('resize', mide);
  mide();
  return { pinta, arranca: () => requestAnimationFrame(bucle) };
};
