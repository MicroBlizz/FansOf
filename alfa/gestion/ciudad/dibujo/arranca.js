// Arranca la página: la pinta, escucha al panel que la enseña y le avisa de que está lista. Va el último.
'use strict';
(() => {
  const pagina = new CIUDAD.Pagina(),
    pinta = CIUDAD.pintor(document.getElementById('plantilla').content.firstElementChild, document.getElementById('todo'));
  CIUDAD.pagina = pagina;
  pagina.repinta = () => pinta(pagina.renderVals());
  pagina.repinta();
  pagina.monta();
  addEventListener('message', (ev) => {
    const m = CIUDAD.mensaje(ev, window);
    if (m) pagina.atiende(m);
  });
  window.parent.postMessage({ ciudad: 'lista' }, location.origin);
})();
