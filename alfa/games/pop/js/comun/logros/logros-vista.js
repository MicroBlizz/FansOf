// Fans of Pop · LOS LOGROS, lo que se ve (tarea #1013; boceto aprobado por Pepins el 27-12-2026): la pantalla (se entra desde Perfil →
// MIS LOGROS), y el aviso de medalla nueva al volver al camino. Estilos en css/logros.css.
'use strict';
const PP_LOGROS_VISTA = { tab: 'camino' };
const PP_MEDALLA_AVISO = Object.freeze(['¡Medalla de bronce!', '¡Medalla de plata!', '¡Medalla de oro!']);
const ppLogroMoneda = n => `${ppIcono('i-moneda', 20)}${n}`;
const ppLogroDisco = (img, medallas, grande) => `<span class="pp-logro-disco pp-logro-m${medallas}${grande ? ' pp-grande' : ''}"><img src="${ppRetosImg(img)}" alt=""></span>`;
function ppLogroFila(x) {
  const d = document.createElement('div'), pct = x.hecho ? 100 : Math.round(100 * Math.min(1, x.v / x.meta));
  d.className = 'pp-logro' + (x.listo ? ' pp-listo' : '');
  d.innerHTML = `${ppLogroDisco(x.img, x.ganadas)}<div class="pp-logro-info"><b>${tr(x.nombre)}</b><small>${tr(x.texto, { n: x.meta })}</small>
    <span class="pp-logro-barra"><i style="width:${pct}%"></i></span><span class="pp-logro-puntos">${[0, 1, 2].map(i => `<u class="${i < x.ganadas ? 'pp-si' : ''}"></u>`).join('')}</span></div>`;
  if (x.listo) {
    const b = ppBoton('', 'pp-logro-cobrar', () => { PP_LOGROS.cobra(x.id); play('ppPremio'); ppVentanaLogros(); });
    b.innerHTML = `<span>${tr('COBRAR')}</span><span>${ppLogroMoneda(x.monedas)}</span>`;
    d.appendChild(b);
  } else d.insertAdjacentHTML('beforeend', `<span class="pp-logro-premio">${x.hecho ? tr('¡Hecho!') : ppLogroMoneda(x.premio)}</span>`);
  return d;
}
function ppVentanaLogros(tab) {
  if (tab) PP_LOGROS_VISTA.tab = tab;
  const antes = !tab && $pp('.pp-logros') ? $pp('#pp-tarjeta').scrollTop : 0;
  const todos = PP_LOGROS.lista(), n = PP_LOGROS.medallas(), pendientes = todos.filter(x => x.listo);
  const t = ppAbre(`<h2>${tr('Mis logros')}</h2>`, true);
  t.classList.add('pp-logros');
  t.insertAdjacentHTML('beforeend', `<div class="pp-logro-total">${ppEsc(tr('{a} de {b} medallas', { a: n, b: PP_LOGROS_R.TOTAL }))}<span class="pp-logro-barra"><i style="width:${Math.round(100 * n / PP_LOGROS_R.TOTAL)}%"></i></span></div>`);
  if (pendientes.length > 1) t.appendChild(ppBoton(tr('COBRAR TODO'), 'pp-btn2 pp-oro', () => { PP_LOGROS.cobra(); play('ppPremio'); ppVentanaLogros(); }));
  const pestanas = ppPfEl('div', 'pp-logro-tabs');
  for (const c of PP_LOGROS_R.CATEGORIAS) {
    const hay = pendientes.some(x => x.cat === c.id), b = ppBoton(tr(c.nombre), c.id === PP_LOGROS_VISTA.tab ? 'pp-on' : '', () => ppVentanaLogros(c.id));
    if (hay) b.insertAdjacentHTML('beforeend', '<i class="pp-logro-aviso"></i>');
    pestanas.appendChild(b);
  }
  t.appendChild(pestanas);
  for (const x of todos.filter(y => y.cat === PP_LOGROS_VISTA.tab).sort((a, b) => b.listo - a.listo || a.hecho - b.hecho)) t.appendChild(ppLogroFila(x));
  ppBotonVolver(t, () => ppVentanaPerfil(), { tema: 'mundos' });
  if (antes) queueMicrotask(() => { t.scrollTop = antes; }); else ppTutorial('logros');
}
// el aviso al volver al camino (js/comun/pase/pase.js): una medalla nueva, o cuántas hay (la primera vez, todo lo ya jugado)
function ppLogrosAlLlegar() {
  if (!PP_LOGROS.activo() || !ppPrimerosVe('feria')) return false;
  const nuevas = PP_LOGROS.nuevas();
  if (!nuevas.length) return false;
  PP_LOGROS.vistas();
  const m = nuevas[0], una = nuevas.length === 1;
  const t = ppAbre(`<h2>${una ? tr(PP_MEDALLA_AVISO[m.medalla]) : tr('¡{n} medallas nuevas!', { n: nuevas.length })}</h2>`);
  t.classList.add('pp-logro-nueva');
  t.insertAdjacentHTML('beforeend', `${ppLogroDisco(m.img, m.medalla + 1, true)}<p><b>${tr(m.nombre)}</b></p>`);
  t.appendChild(ppBoton(tr('VER MIS LOGROS'), 'pp-btn pp-oro', () => ppVentanaLogros(PP_LOGROS_R.LISTA.find(l => l.id === m.id).cat)));
  t.appendChild(ppBoton(tr('SEGUIR'), 'pp-btn2', ppCierra));
  play('ppPremio');
  return true;
}
