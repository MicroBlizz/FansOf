// Fans of Squish · aplicación · ÁNIMO: quién está contento y quién no después de cada movimiento, y lo que se contagia a los demás.
'use strict';
SQ.corazon = (x, y, espera = 0) => {
  const { azar } = SQ.puertos;
  SQ.E.part.push({ x, y, t: -espera, v: 0.8 + azar() * 0.5, k: 0.30 + azar() * 0.14, f: azar() * 6 });
};
SQ.corazones = (a, cuantos) => {
  const [x, y] = a.b.donde();
  for (let i = 0; i < cuantos; i++) SQ.corazon(x + (SQ.puertos.azar() - 0.5) * 0.8, y - 0.2, i * 0.09);
};
// los de al lado notan el golpe
SQ.vecinos = (a, fuerza) => {
  for (const b of SQ.E.A) if (b !== a && Math.hypot(b.x - a.x, b.y - a.y) < 2.6) b.b.golpe(a.x, a.y, fuerza);
};
(() => {
  // la música suma un instrumento por cada especie contenta
  function llenaMusica() {
    const { A } = SQ.E, especies = [...new Set(A.map(a => SQ.especie(a.k)))];
    SQ.puertos.musica.llena(especies.filter(e => A.every(a => SQ.especie(a.k) !== e || a.bien)).length / especies.length);
  }
  function mira(a, puestos) {
    const v = SQ.contento(SQ.E.puzle, a.k, puestos);
    a.bien = v === true; a.mal = v === false;
  }
  // al levantar uno, los demás se recalculan sin liarla
  SQ.calla = () => {
    const puestos = SQ.puestos();
    for (const a of SQ.E.A) mira(a, puestos);
    llenaMusica();
  };
  // al soltarlo: si alguien no lo está, que la líe; si están todos, se ha ganado
  SQ.revisa = () => {
    const { E } = SQ, puestos = SQ.puestos();
    E.cola = [];
    for (const a of E.A) {
      const antes = a.bien;
      mira(a, puestos);
      if (a.bien && !antes && a.puesto) { a.contento = 1.1; SQ.corazones(a, 3); SQ.puertos.voz.habla(a.k, 'bien'); }
      if (a.mal && !a.liado && !E.cola.some(b => SQ.especie(b.k) === SQ.especie(a.k))) E.cola.push(a);
    }
    llenaMusica();
    if (E.cola.length) SQ.empiezaLio(E.cola[0]);
    else if (SQ.completo(E.puzle, puestos)) SQ.gana();
    else if (E.A.every(a => a.puesto)) SQ.burlaTopo();
  };
})();
