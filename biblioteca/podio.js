// Fans Of · LA WEB · el podio de «Tú decides cuál evoluciona» (tarea 925): los tres prototipos con más votos, con su dibujo y su puesto. Sale en la portada y en /juegos/.
// Quién sube lo decide GRUPOS.masPedidos (grupos.js). Tocar uno abre su ficha, donde se vota. Con menos de tres votados no hay podio y queda solo el texto.
'use strict';
const PODIO = (() => {
  const PUESTOS = 3;
  function escalon(j, puesto) {
    const a = document.createElement('a'), im = document.createElement('img'), nombre = document.createElement('span'), n = document.createElement('b');
    a.className = 'ev-p' + puesto; a.href = j.ficha;
    im.alt = ''; im.width = 1280; im.height = 720; im.src = j.cartel;
    nombre.textContent = j.nombre.replace(/^FANS OF /, ''); nombre.translate = false;
    n.textContent = puesto;
    a.append(im, nombre, n);
    return a;
  }
  // los tres primeros, del 1.º al 3.º; el orden en pantalla (2, 1, 3) lo pone el CSS, así el teclado y el lector de pantalla van por puesto
  function pinta(caja, juegos, votos) {
    const prototipos = juegos.filter(j => j.seccion === 'prototipos');
    const top = GRUPOS.masPedidos(votos, prototipos.map(j => j.id), PUESTOS);
    caja.replaceChildren(...(top.length < PUESTOS ? [] : top.map((x, i) => escalon(prototipos.find(j => j.id === x.id), i + 1))));
  }
  return Object.freeze({ pinta });
})();
