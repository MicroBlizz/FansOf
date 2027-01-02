// Fans Of · LA WEB · apunta en este navegador (fansof-jugados) cada juego que se abre desde la web, para la fila SIGUE JUGANDO de la portada. La regla, en jugados.js.
// APUNTA_JUGADOS.lee() → lo apuntado, tal como está guardado (jugados.js descarta lo que no valga).
'use strict';
const APUNTA_JUGADOS = (() => {
  const GUARDADO = 'fansof-jugados';
  const lee = () => { try { return JSON.parse(localStorage.getItem(GUARDADO) || '[]'); } catch (e) { return []; /* sin almacenamiento o roto: nada jugado */ } };
  const guarda = l => { try { localStorage.setItem(GUARDADO, JSON.stringify(l)); } catch (e) { /* sin almacenamiento: la fila no sale */ } };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]'), id = a ? JUGADOS.idDeEnlace(a.getAttribute('href')) : '';
    if (id) guarda(JUGADOS.anotar(lee(), id, Date.now()));
  }, true);
  return Object.freeze({ lee });
})();
