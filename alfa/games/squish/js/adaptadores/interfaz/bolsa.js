// Fans of Squish · adaptador · BOLSA: las monedas que se tienen, encima del botón Pista. Las que se ganan vuelan hasta ella una a una.
'use strict';
SQ.creaBolsa = () => {
  const { $ } = SQ, bolsa = $('bolsa'), cifra = bolsa.lastElementChild, sinMoverse = matchMedia('(prefers-reduced-motion: reduce)');
  const VUELO = 620, CADA = 75, MAXIMO = 10;
  let tiene = 0, turno = 0;
  const escribe = n => { cifra.textContent = n; };
  function bote() { bolsa.classList.remove('sq-bote'); void bolsa.offsetWidth; bolsa.classList.add('sq-bote'); }
  const centro = q => { const r = q.getBoundingClientRect(), c = $('caja').getBoundingClientRect(); return [r.left - c.left + r.width / 2, r.top - c.top + r.height / 2]; };
  function moneda([x0, y0], [x1, y1], i, llega) {
    const m = document.createElement('i');
    m.className = 'sq-mon sq-vuela'; $('caja').append(m);
    const lado = (i % 2 ? 1 : -1) * (14 + i * 5), en = (x, y, s) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s})` });
    const vuelo = m.animate([en(x0, y0, 0.4), { ...en(x0 + lado, y0 - 34, 1.25), offset: 0.3 }, en(x1, y1, 0.8)], { duration: VUELO, delay: i * CADA, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'both' });
    vuelo.onfinish = () => { m.remove(); llega(); };
  }
  return {
    pon(n) { turno++; tiene = n; escribe(n); },
    // de lo que había a `n`, saliendo de `origen`
    vuelan(n, origen) {
      const suyo = ++turno, antes = tiene, gana = n - antes, cuantas = Math.min(MAXIMO, gana);
      tiene = n;
      if (gana <= 0 || sinMoverse.matches) { escribe(n); return; }
      const a = centro(origen), b = centro(bolsa.firstElementChild);
      let van = 0;
      for (let i = 0; i < cuantas; i++) moneda(a, b, i, () => { if (suyo !== turno) return; van++; escribe(Math.round(antes + gana * van / cuantas)); bote(); });
    },
  };
};
