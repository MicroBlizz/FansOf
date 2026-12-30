// Fans Of Tapas · adaptador · GUÍA: el «Cómo se juega» por páginas (datos/guia.js). Se pasan con los botones o deslizando, y desde
// cualquiera se abre la práctica.
'use strict';
FT.creaGuia = (raiz, practicar) => {
  const $ = id => raiz.querySelector('#ft-' + id), panel = $('guia'), total = FT.GUIA.length, TIRON = 40;   // píxeles para pasar de página
  let en = 0, desde = null;
  function pinta() {
    const p = FT.GUIA[en];
    $('guia-titulo').textContent = tr(p.titulo); $('guia-texto').textContent = tr(p.texto);
    $('guia-foto').src = NUCLEO.ruta(`./img/guia/${p.foto}.webp`);
    $('guia-puntos').replaceChildren(...FT.GUIA.map((_, i) => Object.assign(document.createElement('i'), { className: i === en ? 'ft-puesto' : '' })));
    $('guia-antes').disabled = en === 0; $('guia-sigue').disabled = en === total - 1;
  }
  const pasa = n => { en = FT.cl(en + n, 0, total - 1); pinta(); };
  const cierra = () => { panel.hidden = true; };
  $('guia-antes').onclick = () => pasa(-1);
  $('guia-sigue').onclick = () => pasa(1);
  $('guia-salir').onclick = () => { cierra(); $('menu').hidden = false; };
  $('guia-practica').onclick = async () => { cierra(); $('menu').hidden = false; await $('repetir').onclick(); };
  // con el móvil de pie el escenario va girado: vale el tirón más largo de los dos ejes
  panel.addEventListener('pointerdown', e => { desde = [e.clientX, e.clientY]; });
  panel.addEventListener('pointerup', e => {
    if (!desde) return;
    const dx = e.clientX - desde[0], dy = e.clientY - desde[1], d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    desde = null;
    if (Math.abs(d) > TIRON) pasa(d < 0 ? 1 : -1);
  });
  return { abre() { en = 0; pinta(); $('menu').hidden = true; panel.hidden = false; } };
};
