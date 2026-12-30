// Fans of Squish · adaptador · inicio · TÍTULO: las letras sueltas del logo, con el movimiento de dominio/gelatina.js, y la cabeza de
// CrazyBunny haciendo de punto de la i. `fotos`: las imágenes ya cargadas, por su nombre; así la caída se ve entera.
'use strict';
SQ.creaTitulo = (caja, voz, fotos) => {
  const { letras, lema, cabeza } = SQ.INICIO, { azar } = SQ.puertos;
  function pieza({ img, x, y, w }, clase) {
    const i = fotos[img];
    Object.assign(i, { alt: '', className: clase, draggable: false });
    Object.assign(i.style, { left: x + '%', top: y + '%', width: w + '%' });
    caja.append(i);
    return i;
  }
  const deLema = pieza(lema, 'sq-lema'), piezas = letras.map(l => pieza(l, 'sq-letra')), abre = pieza(cabeza, 'sq-cabeza'), cierra = pieza({ ...cabeza, img: cabeza.cierra }, 'sq-cabeza');
  piezas.forEach((p, i) => { p.dataset.letra = i; }); abre.dataset.letra = cierra.dataset.letra = cabeza.sobre;
  let L = SQ.creaGelatina(letras.length), falta = 4, parpadeo = 2, ancho = 0;
  const pon = (q, x, y, g, a) => { q.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${g.toFixed(4)}rad) scale(${(1 + a * 0.55).toFixed(4)},${(1 - a).toFixed(4)})`; };
  function pinta(tau) {
    L.forEach((q, i) => { const alto = letras[i].alto * ancho; pon(piezas[i], q.x * alto, q.y * alto, q.g, q.a); });
    const s = L[cabeza.sobre], alto = letras[cabeza.sobre].alto * ancho;
    for (const c of [abre, cierra]) pon(c, s.x * alto - s.g * alto * 0.8, (s.y * 1.12 + s.a) * alto, s.g * 1.5 + Math.sin(tau * 1.3) * 0.035, s.a * 0.6);
    abre.style.opacity = parpadeo > 0 ? 1 : 0; cierra.style.opacity = parpadeo > 0 ? 0 : 1;
    pon(deLema, 0, Math.sin(tau * 1.2) * ancho * 0.006, Math.sin(tau * 0.9) * 0.012, 0);
  }
  return {
    entra() { L = SQ.creaGelatina(letras.length); falta = 4; },
    mueve(tau, dt) {
      ancho = ancho || caja.clientWidth;
      const n = Math.max(1, Math.round(dt * 120));   // pasos pequeños: el muelle no se dispara aunque el móvil vaya lento
      for (let i = 0; i < n; i++) SQ.pasaGelatina(L, tau, dt / n);
      if ((falta -= dt) <= 0) { SQ.sorprende(L, azar); falta = 3 + azar() * 3.5; }
      if ((parpadeo -= dt) < -0.13) parpadeo = 1.6 + azar() * 3;
      pinta(tau);
    },
    mide() { ancho = 0; },
    toca(i, lado) { SQ.aprieta(L, i, lado); parpadeo = i === cabeza.sobre ? 0 : parpadeo; falta = Math.max(falta, 2); voz.chof(); },
  };
};
