// Fans of Squish · aplicación · GESTO: lo que siente cada animal a cada instante. Mimos, sustos, sueño, a dónde mira y cuánto se inclina.
'use strict';
(() => {
  const SIN_GUINO = ['bunny', 'sq1', 'perro2'];

  function llevado(a, s, dt) {
    if (s.lleva) { a.x = s.suj.x + s.suj.dx; a.y = s.suj.y + s.suj.dy; }
    a.alza += ((s.lleva ? 1 : 0) - a.alza) * Math.min(1, dt * 14);
  }
  // ronronea y suelta corazones mientras se le acaricia
  function mimos(a, s, dt) {
    if (!s.mima) { a.mimo = Math.max(0, a.mimo - dt * 1.8); return; }
    const { suj } = s;
    a.mimo = Math.min(1, a.mimo + dt * 4);
    suj.habla -= dt * (0.7 + Math.min(2.2, suj.roce * 1.3)); suj.roce *= Math.pow(0.12, dt);
    if (suj.habla > 0) return;
    suj.habla = 1.5;
    SQ.puertos.voz.habla(a.k, 'mimo');
    SQ.corazon(suj.x + (SQ.puertos.azar() - 0.5) * 0.5, suj.y - 0.2);
  }
  function parpadea(a, s, dt) {
    const { azar } = SQ.puertos;
    a.susto = Math.max(0, a.susto - dt); a.contento = Math.max(0, a.contento - dt); a.brinco = Math.max(0, a.brinco - dt);
    a.parp -= dt; a.cierra -= dt;
    if (a.parp >= 0) return;
    a.parp = 2 + azar() * 4; a.guina = !SIN_GUINO.includes(a.d) && azar() < 0.3; a.cierra = a.guina ? 0.7 : 0.13;
  }
  // en el suelo, si nadie les hace caso, se duermen o dan un brinquito
  function seAburre(a, s, dt) {
    if (SQ.E.escena !== 'juego' || a.puesto || s.suj || SQ.E.lio) { a.sueno = a.quieto = 0; return; }
    a.quieto += dt;
    if (a.quieto > 9 + a.fila * 2.5) a.sueno = 1; else if (SQ.puertos.azar() < dt * 0.05) a.brinco = 0.4;
  }
  // mientras se le lleva: se enciende donde cabe y protesta donde no
  function protesta(a, s, dt) {
    a.esp += dt * (s.lleva ? 9 : 1.1); a.nocabe = false;
    if (s.lleva) {
      const p = SQ.prueba(a);
      a.nocabe = p.sobre && !p.va;
      if (a.nocabe && !a.quejado) SQ.puertos.voz.habla(a.k, 'no');
      a.quejado = a.nocabe ? 1 : 0;
      if (p.va) for (const [r, c] of SQ.celdas(a.k, p.va)) SQ.puertos.escena.enciende(r, c);   // si lo va a lanzar una seta, se ve dónde cae
    }
    a.nube += ((a.nocabe ? 1 : 0) - a.nube) * Math.min(1, dt * 12);
  }
  const tieneMania = a => a.k !== 'conejoZ' && (!['meer', 'cow'].includes(a.k) || !!SQ.E.puzle.sombra) && (a.k !== 'vaca' || SQ.E.A.some(b => b.k === 'cow'));
  // qué dibujo lleva el bocadillo: su manía o, en el huerto, lo que le ha molestado
  function dice(a, reprocha) {
    const { puzle } = SQ.E;
    if (reprocha && SQ.porque(puzle, a.k, SQ.puestos()) === 'barro') return 'barroNo';
    return SQ.especie(a.k) === 'coon' && puzle.barro ? 'barroSi' : SQ.especie(a.k);
  }
  // el bocadillo con lo que quiere: al cogerlo, si ya se sabe su manía; y en la fiesta, el primero que siga enfadado
  function pideAlgo(a, s, dt) {
    const { E } = SQ, avisa = s.lleva && E.guarda.sabe[SQ.especie(a.k)] && !a.nocabe && tieneMania(a);
    const reprocha = E.escena === 'fiesta' && a.mal && E.fin.t > 1.1 && a === E.A.find(b => b.mal);
    const gira = SQ.pideGirar(a);
    if (gira) a.dice = 'gira'; else if (avisa || reprocha) a.dice = dice(a, reprocha);
    a.boca += ((gira || avisa || reprocha ? 1 : 0) - a.boca) * Math.min(1, dt * 12);
  }
  // al dedo si lo hay, hacia donde lo llevan si lo llevan; si no, a su aire
  function hacia(a, s, c) {
    const { suj, tau } = SQ.E;
    if (s.lleva) return [-a.vx * 0.25, -0.5 - a.vy * 0.2];
    if (suj) return [suj.x - c[0], suj.y - c[1]];
    return [Math.sin(tau * 0.31 + a.fila * 1.9) * 1.6, Math.sin(tau * 0.23 + a.fila * 2.7)];
  }
  function mira(a, s, dt) {
    const c = a.b.donde(), [tx, ty] = hacia(a, s, c), l = Math.max(1, Math.hypot(tx, ty)), q = Math.min(1, dt * 9);
    a.mira[0] += (tx / l - a.mira[0]) * q; a.mira[1] += (ty / l - a.mira[1]) * q;
    if (s.mima) a.lado += (SQ.entre((s.suj.x - c[0]) * 2.2, -1, 1) - a.lado) * Math.min(1, dt * 6);
  }
  // por dónde lo tiene el dedo, en medidas del cuerpo sin girar
  const enReposo = ({ lx, ly }, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return { x: lx * c + ly * s, y: ly * c - lx * s }; };
  function corre(a, s, dt) {
    const { azar } = SQ.puertos, f = Math.min(1, dt * 12), va = s.lleva || a.salto > 0;
    if (a.ox === null) { a.ox = a.x; a.oy = a.y; }
    a.vx += ((va ? a.x - a.ox : 0) / dt - a.vx) * f; a.vy += ((va ? a.y - a.oy : 0) / dt - a.vy) * f;
    a.ox = a.x; a.oy = a.y;
    if (azar() < dt * 0.25) a.tic = a.tic !== undefined ? undefined : 1 + Math.floor(azar() * 2);   // una oreja que se mueve sola
    a.tira = s.lleva ? enReposo(s.suj, a.ang) : null;
  }
  const PASOS = [llevado, mimos, parpadea, seAburre, protesta, pideAlgo, mira, corre];
  SQ.siente = (a, dt) => {
    const suj = SQ.E.suj && SQ.E.suj.a === a ? SQ.E.suj : null, lleva = !!suj && suj.modo === 'lleva';
    const s = { suj, lleva, mima: !!suj && !lleva && SQ.puertos.ahora() - suj.t > 230 };
    for (const paso of PASOS) paso(a, s, dt);
  };
})();
