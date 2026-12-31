// Fans Of · LA PORTADA NUEVA (tarea 1076, ADR 496): cambia las secciones de la portada corta por las del molde #pg-molde (Pop a lo grande y los demás juegos con su
// ilustración) y quita LO COMÚN, que ya está en el pie. Se carga justo detrás del molde, antes de que nadie use esas secciones. Solo con la web nueva (menu.js).
'use strict';
(() => {
  if (!document.documentElement.classList.contains('web-nueva')) return;
  const molde = document.getElementById('pg-molde');
  for (const id of ['inicio', 'principales', 'lo-ultimo', 'quienes']) document.getElementById(id).remove();
  molde.replaceWith(molde.content);
  document.addEventListener('DOMContentLoaded', () => { const legal = document.getElementById('legal'); if (legal) legal.remove(); });
})();
