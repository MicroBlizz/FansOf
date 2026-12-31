// Fans of Squish · aplicación · COGER: tocar, acariciar, llevar y soltar un animal. Los adaptadores traducen el dedo a casillas.
'use strict';
// el que está bajo el dedo: primero los sueltos y los de más abajo; si no, con un poco de manga ancha
SQ.encima = (x, y) => {
  const orden = [...SQ.E.A].sort((a, b) => (!!a.puesto - !!b.puesto) || b.y - a.y);
  return orden.find(a => a.toca(x, y, 0)) || orden.find(a => a.toca(x, y, 0.14));
};
// devuelve true si se ha cogido algo
SQ.coge = (x, y, id) => {
  const { E } = SQ;
  if (E.suj || !SQ.libre()) return false;
  E.mano.quieto = 0;
  for (const b of E.A) b.sueno = b.quieto = 0;
  const a = SQ.encima(x, y);
  if (!a) { SQ.tocaSuelo(Math.floor(y - E.OY), Math.floor(x - E.OX)); return false; }
  E.suj = { a, id, x0: x, y0: y, x, y, t: SQ.puertos.ahora(), lx: x - a.x, ly: y - a.y, dx: a.x - x, dy: a.y - y, modo: 'toque', roce: 0, habla: 0, antes: { x: a.x, y: a.y, puesto: a.puesto } };
  a.b.golpe(a.x, a.y, 0.5);
  return true;
};
SQ.arrastra = (x, y) => {
  const s = SQ.E.suj, { a } = s, { voz } = SQ.puertos;
  s.roce += Math.hypot(x - s.x, y - s.y); s.x = x; s.y = y;
  // un animal suelto se coge enseguida; uno colocado aguanta más, para poder acariciarlo
  if (s.modo !== 'lleva' && Math.hypot(x - s.x0, y - s.y0) > (a.puesto ? 0.72 : 0.34)) {
    s.modo = 'lleva'; SQ.E.mano.visto = true; a.mimo = 0;
    SQ.quita(a);
    voz.pop(); voz.habla(a.k, 'coge');
    SQ.vecinos(a, 1.4); SQ.calla();
  } else if (s.modo === 'toque' && s.roce > 0.12) s.modo = 'mimo';
};
(() => {
  // MechaVaca pesa: tiembla todo, los demás dan un botecito y saltan los trastos
  function pesa(a) {
    const { E } = SQ, l = E.puzle;
    E.tiembla = 0.18;
    SQ.puertos.voz.tono(110, 45, 0.28, 0.5);
    for (const b of E.A) if (b !== a) b.brinco = 0.38;
    for (const c of [...l.tapa, ...(l.zana ? [l.zana] : [])]) SQ.puertos.escena.saltaTrasto(...c);
  }
  function encaja(a, sitio) {
    a.puesto = sitio; [a.x, a.y] = SQ.sitio(a, sitio);
    SQ.puertos.voz.chof(); a.b.golpe(a.x, a.y, 3.2); SQ.vecinos(a, 1.6);
    if (a.k === 'cow') pesa(a);
    SQ.cambiaHuerto(a);
    SQ.revisa();
  }
  // cae en una seta y sale disparado hasta su hueco
  function rebota(a, desde, hasta) {
    [a.x, a.y] = SQ.sitio(a, desde);
    SQ.puertos.escena.botaSeta(SQ.celdas(a.k, desde)); SQ.puertos.voz.tono(220, 900, 0.22, 0.3);
    SQ.vuela(a, ...SQ.sitio(a, hasta), () => encaja(a, hasta));
  }
  function noCabe(a, antes) {
    a.x = antes.x; a.y = antes.y; a.puesto = antes.puesto; a.susto = 0.8;
    SQ.puertos.voz.habla(a.k, 'no');
    SQ.calla();
  }
  function alSuelo(a) {
    const { E } = SQ;
    a.x = SQ.entre(a.x, E.x0 + a.w / 2 - 0.1, E.x1 + 0.1 - a.w / 2); a.y = SQ.entre(a.y, E.OY + E.puzle.R + 0.55 + a.h / 2, E.suelo - a.h / 2);
    SQ.puertos.voz.chof(); a.b.golpe(a.x, a.y, 2.6);
  }
  function deja(s) {
    const { a } = s, p = SQ.prueba(a);
    a.nocabe = false;
    if (p.va === p.sitio) encaja(a, p.sitio); else if (p.va) rebota(a, p.sitio, p.va); else if (p.den) noCabe(a, s.antes); else alSuelo(a);
  }
  Object.assign(SQ, { encaja, alSuelo, asienta: (a, suelta, sitio) => { if (String(suelta) === String(sitio)) encaja(a, sitio); else rebota(a, suelta, sitio); } });
  function toque(s) {
    if (SQ.E.puzle.gira) { SQ.gira(s.a); return; }
    s.a.b.golpe(s.x, s.y, 1.5); s.a.mimo = 0.7; SQ.puertos.voz.habla(s.a.k, 'mimo');
  }
  SQ.suelta = () => {
    const { E } = SQ, s = E.suj;
    if (!s) return;
    E.suj = null; E.mano.quieto = 0;
    if (s.modo === 'lleva') deja(s);
    else if (s.modo === 'toque' && SQ.puertos.ahora() - s.t < 260) toque(s);
  };
})();
