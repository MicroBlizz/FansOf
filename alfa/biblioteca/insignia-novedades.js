// Fans Of · LA WEB · el número de novedades sin ver en «Novedades» del menú y de la barra del móvil (Arkioner, 23-11-2026). Lo cuentan novedades/ventana.js (en /juegos/) y
// novedades/aviso-portada.js (en la portada) con el aviso 'novedades:nuevas' { n }; abrir la ventana lo pone a cero.
'use strict';
document.addEventListener('novedades:nuevas', e => {
  const n = e.detail.n, t = (s, datos) => (typeof tr === 'function' ? tr(s, datos) : s);
  document.querySelectorAll('.pn-insignia').forEach(x => x.remove());
  if (!n) return;
  document.querySelectorAll('#abrir-novedades, .pn-barra a[data-pn="novedades"]').forEach(a => {
    const s = document.createElement('span');
    s.className = 'pn pn-insignia'; s.textContent = n; s.setAttribute('role', 'status'); s.setAttribute('aria-label', n === 1 ? t('1 nueva') : t('{n} nuevas', { n }));
    a.append(s);
  });
});
