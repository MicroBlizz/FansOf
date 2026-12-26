// Fans of Pop · LA FICHA DE UNA AYUDA (tarea 1005): una animación corta en bucle de lo que hace cada ayuda (martillo, bomba, +3 toques, deshacer, pista,
// superbomba y red), para repasarla cuando quieras. Sale en la ventanita de comprar (js/comun/tienda/ayuda-compra.js) y, en la tienda, al tocar el «?» de su tarjeta
// (js/comun/tienda/tienda-venta.js). PP_AYUDA_FICHA son las escenas (dominio puro); el dibujo es HTML y css/ayuda-ficha.css.
'use strict';
const PP_AYUDA_FICHA = (() => {
  const f = Object.freeze, todas = n => Array.from({ length: n }, (_, i) => i);
  // el círculo de la superbomba: las casillas a menos de `r` del centro
  const disco = (lado, r) => todas(lado * lado).filter(i => Math.hypot(i % lado - (lado - 1) / 2, Math.floor(i / lado) - (lado - 1) / 2) <= r);
  const escena = (lado, cambia, hace, golpe, op = {}) => f({ lado, cambia: f(cambia), hace, golpe, hay: f(op.hay || todas(lado * lado)), mas: op.mas || '' });
  // hace: lo que les pasa a las casillas de `cambia` cuando cae el dibujo de la ayuda en `golpe`: 'cae' (hacen pop), 'sube' (vuelven a subir) o 'marca' (Lola las señala)
  const ESCENAS = f({
    martillo: escena(3, [4], 'cae', 4),
    bomba: escena(5, [6, 7, 8, 11, 12, 13, 16, 17, 18], 'cae', 12),
    toques3: escena(3, [], 'cae', 4, { mas: '+3' }),
    deshacer: escena(3, [3, 4], 'sube', 4),
    pista: escena(3, [0, 1], 'marca', 4, { hay: [0, 1, 3, 4, 5, 7] }),
    superbomba: escena(7, disco(7, 3.2), 'cae', 24),
    red: escena(1, [0], 'marca', 0),
  });
  const de = k => ESCENAS[k] || null;
  // las casillas de la escena, en orden: { hay, hace } (hace: null si no le pasa nada)
  const casillas = e => todas(e.lado * e.lado).map(i => f({ hay: e.hay.includes(i), hace: e.cambia.includes(i) ? e.hace : null }));
  return f({ de, casillas });
})();
// el dibujo de la ficha de `k` (cadena vacía si no tiene escena)
function ppAyudaFichaHtml(k) {
  const e = PP_AYUDA_FICHA.de(k); if (!e) return '';
  const pop = PP_AYUDA_FICHA.casillas(e).map(c => `<i class="${c.hay ? 'pp-f-hay' : ''}${c.hace ? ' pp-f-' + c.hace : ''}"></i>`).join('');
  const x = ((e.golpe % e.lado) + 0.5) / e.lado * 100, y = (Math.floor(e.golpe / e.lado) + 0.5) / e.lado * 100;
  return `<div class="pp-ficha-ayuda" aria-hidden="true" style="--lado:${e.lado}">${pop}<span class="pp-f-ico" style="left:${x}%;top:${y}%">${ppIconoAyuda(k, 56)}</span>${e.mas ? `<b class="pp-f-mas">${e.mas}</b>` : ''}</div>`;
}
// la ventana de la ficha, desde la tienda; al cerrarla, `vuelta`
function ppVentanaFichaAyuda(k, vuelta) {
  const A = PP_CFG.ayudas[k], t = ppAbre(`<h2>${tr(A.nombre)}</h2>${ppAyudaFichaHtml(k)}<p class="pp-sub">${tr(A.texto)}</p>`);
  t.appendChild(ppBoton(tr('¡VALE!'), 'pp-btn', vuelta));
}
