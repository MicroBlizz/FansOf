// Fans of Rumble · Opciones → Colores del juego: la paleta clásica o Taberna, Neón y Pergamino.
// Con el arte pintado encendido (lo avisa con ponArtePintado), la clásica deja de ser morada y pasa a azul marino ('marino', tarea 793).
// Se guarda en SAVE.paleta y se aplica con html[data-paleta]; los colores de cada una están en css/paletas.css.
'use strict';
const PALETAS = { '': '#150b21', taberna: '#0e2626', neon: '#12141c', pergamino: '#f3ead7' };   // el color de la barra del navegador en cada una
function paletaActual() { return SAVE && Object.prototype.hasOwnProperty.call(PALETAS, SAVE.paleta || '') ? SAVE.paleta || '' : ''; }
// lo que enseña la muestra de la paleta clásica: [fondo, botón principal, botones de modo, premios]
const MUESTRA_CLASICA = { morada: ['#26143c', '#ff7a1a', '#8f5ae8', '#ffcb3d'], marino: ['#132650', '#ff7a1a', '#2f7bea', '#ffcb3d'] };
let conArtePintado = false;
function ponArtePintado(encendido) { conArtePintado = encendido; aplicarPaleta(); }
function aplicarPaleta() {
  const p = paletaActual(), raiz = document.documentElement, pintado = conArtePintado;
  const vista = p || (pintado ? 'marino' : '');
  raiz.classList.toggle('pintado', pintado);
  if (vista) raiz.dataset.paleta = vista; else delete raiz.dataset.paleta;
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = p || !pintado ? PALETAS[p] : '#0e1a36';
  const mini = document.querySelector('#pal-opts .pal-opt[data-paleta=""] .pal-mini');
  if (mini) MUESTRA_CLASICA[pintado ? 'marino' : 'morada'].forEach((c, i) => mini.style.setProperty(['--f', '--p', '--m', '--r'][i], c));
  document.querySelectorAll('#pal-opts .pal-opt').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.paleta === p)));
}
document.querySelectorAll('#pal-opts .pal-opt').forEach(b => b.addEventListener('click', () => {
  const p = b.dataset.paleta || '';
  if (p === paletaActual()) return;
  if (p) SAVE.paleta = p; else delete SAVE.paleta;
  saveGame(); play('select'); aplicarPaleta();
}));
// al abrir Opciones, y después de cargar un código o de borrar la partida (el SAVE cambia entero)
['#btn-options', '#btn-import', '#btn-reset'].forEach(s => { const b = $(s); if (b) b.addEventListener('click', aplicarPaleta); });
aplicarPaleta();
